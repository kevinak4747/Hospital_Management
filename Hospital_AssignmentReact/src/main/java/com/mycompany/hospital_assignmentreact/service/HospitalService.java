/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.mycompany.hospital_assignmentreact.service;

import com.mycompany.hospital_assignmentreact.dao.LogDAO;
import com.mycompany.hospital_assignmentreact.dao.PatientDAO;
import com.mycompany.hospital_assignmentreact.dao.RoomDAO;
import com.mycompany.hospital_assignmentreact.dto.RoomStatusDTO;
import com.mycompany.hospital_assignmentreact.exceptions.HospitalException;
import com.mycompany.hospital_assignmentreact.model.ActionLog;
import com.mycompany.hospital_assignmentreact.model.Patient;
import com.mycompany.hospital_assignmentreact.model.Room;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.regex.Pattern;

/**
 *
 * @author Kevin
 */
public class HospitalService {
    
    private LogDAO logDao;
    private RoomDAO roomDao;
    private PatientDAO patientDao;
    
    public HospitalService(){
        logDao = LogDAO.getInstance();
        roomDao = RoomDAO.getInstance();
        patientDao = PatientDAO.getInstance();
    }
    
    public void insertRoom(Room r) throws HospitalException{
        // para comprobar si ya existe le mandamos int del #de room,si no trae el objeto vacío es que ya existe
        if(roomDao.getRoomByNumberId(r.getNumberRoom()) != null){
            //mensaje que atrapa el catch del RoomServlet
            throw new HospitalException("Ya existe una habitación con el número indicado");
        }
        //insertar habitación en la base de datos
        roomDao.saveRoom(r);
        
        //si todo ha ido bien creamos el log aquí ya que tenemos que usar atributos del room 
        // y luego lo enviamos a su DAO para que se inserte
        String action = "ALTA_HAB";
        String detail = "Creada habitació " + r.getNumberRoom() + " tipus " + r.getRoomType();
        ActionLog newLog = new ActionLog(action, detail);
        logDao.insertLog(newLog);
        
    }
    
    public void insertPatient(Patient p) throws HospitalException{
        if(!validateNif(p.getNif())){
            throw new HospitalException("El nif " + p.getNif() + " no es válido");
        }
        //comprueba de que no exista un usuario creado ya con ese nif
        if(patientDao.getPatientByNif(p.getNif()) != null){
            //mensaje que atrapa el catch del RoomServlet
            throw new HospitalException("Ya existe un paciente con el nif " + p.getNif());
        }
        //insertar paciente en la base de datos
        patientDao.savePatient(p);
        
        //si todo ha ido bien creamos el log aquí ya que tenemos que usar atributos del room 
        // y luego lo enviamos a su DAO para que se inserte
        String action = "ALTA_PAC";
        String detail = "Registrat pacient " + p.getNif() + " ( " + p.getFullName() + " )";
        ActionLog newLog = new ActionLog(action, detail);
        logDao.insertLog(newLog);
        
    }
    
    public List<Patient> getPatientsWithoutRoom(){
        return patientDao.getAllPatientsWithoutRoom();
    }
    
    public Room assignRoomToPatient(String nifPatientSelected) throws HospitalException{
        //Primero buscamos nuestro objeto paciente
        Patient patientSelected = patientDao.getPatientByNif(nifPatientSelected);
        
        //estos dos if de abajo solo son comprobación pero no se deberían dar ya que hemos comprobado de 
        //traernos solo usuarios que no tuviesen habitación registrada
        if (patientSelected == null) {
            throw new HospitalException("No existe ningún paciente con el nif indicado");
        }

        if (patientSelected.getRoom() != null) {
            throw new HospitalException("El paciente ya tiene una habitación asignada");
        }
        
        //------Parte Principal del Método-----
        //si pasa esos dos primeros filtros declaramos una variable Room la cual setearemos dentro del paciente
        Room roomAssigned;
        
        //si el paciente necesita monitorización solo podemos buscar habitaciones con esta condición
        if(patientSelected.getMonitored()){
            roomAssigned = roomDao.getMonitoredRoom();
            //si después de buscar las habitaciones, no hay disponible damos el feedback adecuado 
            if (roomAssigned == null) {
                throw new HospitalException("No hay habitaciones libres que contengan monitorización en este momento");
            }
        }
        
        //si no necesita monitorización primero buscaremos habitaciones simples y sino ya buscaremos con ...
        else{
            roomAssigned = roomDao.getBasicRoom();
            //comprobamos que si no nos hemos traido ninguna en esta búsqueda buscamos ahora con ...
            if(roomAssigned == null){
                roomAssigned = roomDao.getMonitoredRoom();
            }
            //si después de buscar las habitaciones, no hay disponible damos el feedback adecuado 
            if (roomAssigned == null) {
                throw new HospitalException("No hay habitaciones libres en este momento");
            }
        }
        

        // Guardamos el cambio en la base de datos si hemos logrado asignar la habitación 
        patientDao.updateRoomPatient(patientSelected.getNif(), roomAssigned.getNumberRoom());
        
        //Registramos el Log del ingreso del paciente a la habitación
        String action = "INGR_PAC";
        String detail = "Pacient " + patientSelected.getNif() + " ( " + patientSelected.getFullName() + " )"
                + " assignat a l'habitació " + roomAssigned.getNumberRoom();
        ActionLog newLog = new ActionLog(action, detail);
        logDao.insertLog(newLog);
        
        //devolvemos el objeto habitación al servlet porque para darle el feedback en la vista 
        //necesitamos el número de habitación y el tipo que es 
        return roomAssigned;
        
    }
    
    public List<RoomStatusDTO> getRoomStatusDTO() {
        // Traemos todas las habitaciones desde el DAO para montar el DTO
        List<Room> allRooms = roomDao.getAllRooms();

        // Creamos una lista de DTO para devolver solo los datos que necesita React
        List<RoomStatusDTO> roomStatusDTO = new ArrayList<>();

        // Recorremos todas las habitaciones para calcular su estado y la información del paciente
        for (Room room : allRooms) {

            String status;
            String patientInfo;
            
            //se accede de esta manera también al paciente porque jpa es laxy y se podría quedar colgada
            //un subOjeto al que estemos accediendo, en este caso al patient que está dentro de las rooms
            //y como queremos construir el DTO desde el service tenemos que buscar POR SEPARADO
            Patient patient = patientDao.getPatientByRoomNumber(room.getNumberRoom());

            // Si la habitación no tiene pacientes asignados, está libre 
            if (patient == null) {
                status = "Lliure";
                patientInfo = "-";
            } 
            else {
                status = "Ocupada";
                patientInfo = patient.getNif() + " - " + patient.getFullName();
            }
            
            // Creamos el DTO con los datos ya preparados para la tabla de React
            RoomStatusDTO dtoRoom = new RoomStatusDTO(room.getNumberRoom(),room.getRoomType(),
                    room.getMonitored(),status,patientInfo);
            
            // Añadimos el DTO a la lista final
            roomStatusDTO.add(dtoRoom);
        }

        return roomStatusDTO;
    }
    
    public List <ActionLog>findAllLogsByNif(String nifPatientSelected) throws HospitalException{
        //si el nif no es válido atrapamos la excepción y mostramos mensaje
        if(!validateNif(nifPatientSelected)){
            throw new HospitalException("El nif " + nifPatientSelected + " no es válido");
        }
        List<ActionLog> allLogsByNif;
        allLogsByNif = logDao.findLogsByNif(nifPatientSelected);
        
        return allLogsByNif;
        
    }
    
    public List <Patient> getPatientsWithRoom(){
        return patientDao.getAllPatientsWithRoom();
    }
    
    public void deletePatient(String nifPatientSelected) throws HospitalException{
        
        //buscamos el paciente como objeto con el nif seleccionado
        Patient patientSelected = patientDao.getPatientByNif(nifPatientSelected);

        // Si no existe, lanzamos un error controlado
        if (patientSelected == null) {
            throw new HospitalException("No existe ningún paciente con el nif indicado");
        }

        // Si no tiene habitación asignada, no tiene sentido tramitar el alta médica desde esta pantalla
        if (patientSelected.getRoom() == null) {
            throw new HospitalException("El paciente no tiene habitación asignada");
        }

        // Guardamos los datos antes de modificar y eliminar el paciente para poder 
        //guardar adecuadamente la información en los detalles del log
        String nif = patientSelected.getNif();
        String fullName = patientSelected.getFullName();
        Integer numberRoom = patientSelected.getRoom().getNumberRoom();

        // Primero liberamos la habitación dejando el paciente sin habitación
        patientDao.modifyFreePatientRoom(nif);

        // Después eliminamos el paciente de la base de datos
        patientDao.deletePatient(nif);

        // Registramos el log del alta médica
        String action = "ALTA_MED";
        String detail = "Pacient " + nif + " ( " + fullName + " )"
                + " esborrat. Habitació " + numberRoom + " lliure.";

        ActionLog newLog = new ActionLog(action, detail);
        logDao.insertLog(newLog);
    }
    
    
    
    
    
    
    
    private boolean validateNif(String nif) {
        Pattern REGEXP = Pattern.compile("[0-9]{8}[A-Z]");
        String DIGITO_CONTROL = "TRWAGMYFPDXBNJZSQVHLCKE";
        String[] INVALIDOS = new String[]{"00000000T", "00000001R", "99999999R"};
        return Arrays.binarySearch(INVALIDOS, nif) < 0 // <1>
                && REGEXP.matcher(nif).matches() // <2>
                && nif.charAt(8) == DIGITO_CONTROL.charAt(Integer.parseInt(nif.substring(0, 8)) % 23);
    }
    

    
    
    
}
