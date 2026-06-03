/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.mycompany.hospital_assignmentreact.dao;

import com.mycompany.hospital_assignmentreact.model.Patient;
import com.mycompany.hospital_assignmentreact.model.Room;
import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityManagerFactory;
import jakarta.persistence.Persistence;
import jakarta.persistence.PersistenceException;
import java.util.List;

/**
 *
 * @author Kevin
 */
public class PatientDAO {
    
    //esto siempre va igual
    
    private EntityManagerFactory emf;
    private static PatientDAO instance;
    
    public PatientDAO () {
        //my_persistence_unit es el name que le hemos puesto en <persistence-unit name="my_persistence_unit">
        //para poder hacer la relación con la persistencia
        emf = Persistence.createEntityManagerFactory("my_persistence_unit");
    }
    
    public static PatientDAO getInstance(){
        if(instance == null){
            instance = new PatientDAO();
        }
        return instance;
    }
    
    //hasta aquí
    
    //método solo para buscar por PRIMARY KEY de cualquier clase, es la manera de buscar un objeto de base datos
    //si no encuentra ningún objeto devolverá null y por eso el service comprobamos que sea != null
    public Patient getPatientByNif(String nifPatient){
        //siempre tenemos que crear un EntityManager que es quien nos permite las conexiones
        EntityManager em = emf.createEntityManager();
        Patient p = em.find(Patient.class, nifPatient);
        em.close();
        return p;
    }
    
    
    //esta manera es para insertar un objeto en la base de datos
    public void savePatient(Patient p){
        //siempre tenemos que crear un EntityManager que es quien nos permite las conexiones
        EntityManager em= emf.createEntityManager();
        try{
            em.getTransaction().begin();
            em.persist(p);
            em.getTransaction().commit();
        }
        
        catch(PersistenceException ex){
            if(em.getTransaction().isActive()){
                em.getTransaction().rollback();
            }
            throw ex;
        }
        finally{
            em.close();
        }
        
    }
    
    // Esta manera es para traer los pacientes que todavía no tienen habitación asignada
    // La consulta usa JPQL, por eso se trabaja con la clase Patient y con el atributo room
    public List<Patient> getAllPatientsWithoutRoom() {
        EntityManager em = emf.createEntityManager();
        try {
            List<Patient> patients = em.createQuery("SELECT p FROM Patient p "
                    + "WHERE p.room IS NULL ORDER BY p.fullName",Patient.class).getResultList();
            return patients;
        } finally {
            em.close();
        }
    }
    
    
    // Esta manera es para asignar una habitación a un paciente existente , modificando su habitación
    public void updateRoomPatient(String nifPatient, Integer numberRoom) throws PersistenceException {
        EntityManager em = emf.createEntityManager();

        try {
            //abrimos con el em la transacción
            em.getTransaction().begin();

            // Buscamos el paciente dentro de esta transacción
            Patient patient = em.find(Patient.class, nifPatient);

            // Buscamos la habitación dentro de esta misma transacción
            Room room = em.find(Room.class, numberRoom);

            if (patient != null && room != null) {
                // Modificamos la habitación asignada al paciente
                patient.setRoom(room);
            }
            //cerramos con el em la transacción con los datos actualizados
            em.getTransaction().commit();

        } catch (PersistenceException ex) {
            if (em.getTransaction().isActive()) {
                em.getTransaction().rollback();
            }
            throw ex;
        } finally {
            em.close();
        }
    }
    
    // Esta manera es para buscar el paciente asignado a una habitación concreta buscado por el número
    public Patient getPatientByRoomNumber(Integer numberRoom) {
        EntityManager em = emf.createEntityManager();

        try {
            List<Patient> patients = em.createQuery(
                    "SELECT p FROM Patient p WHERE p.room.numberRoom = :numberRoom",
                    Patient.class
            )
            .setParameter("numberRoom", numberRoom)
            .getResultList();

            if (patients.isEmpty()) {
                return null;
            }

            return patients.get(0);
        } finally {
            em.close();
        }
    }
    
    // Esta manera es para traer los pacientes que tienen habitación asignada
    // La consulta usa JPQL, por eso se trabaja con la clase Patient y con el atributo room
    public List<Patient> getAllPatientsWithRoom() {
        EntityManager em = emf.createEntityManager();
        try {
            List<Patient> patients = em.createQuery("SELECT p FROM Patient p "
                    + "WHERE p.room IS NOT NULL ORDER BY p.fullName",Patient.class).getResultList();
            return patients;
        } finally {
            em.close();
        }
    }
    
    // Esta manera es para liberar la habitación asignada a un paciente
    public void modifyFreePatientRoom(String nifPatient) throws PersistenceException {
        EntityManager em = emf.createEntityManager();

        try {
            //abrimos con el em la transacción
            em.getTransaction().begin();

            // Buscamos el paciente dentro de esta transacción
            Patient patient = em.find(Patient.class, nifPatient);

            if (patient != null) {
                // Dejamos la habitación del paciente a null para liberar la habitación
                patient.setRoom(null);
            }
            //cerramos con el em la transacción con los datos actualizados
            em.getTransaction().commit();

        } catch (PersistenceException ex) {
            if (em.getTransaction().isActive()) {
                em.getTransaction().rollback();
            }
            throw ex;
        } finally {
            em.close();
        }
    }
    
    // Esta manera es para eliminar un paciente existente de la base de datos
    public void deletePatient(String nifPatient) throws PersistenceException {
        EntityManager em = emf.createEntityManager();

        try {
            //abrimos con el em la transacción
            em.getTransaction().begin();

            // Buscamos el paciente dentro de esta transacción
            Patient patient = em.find(Patient.class, nifPatient);

            if (patient != null) {
                // Eliminamos el paciente de la base de datos con el em (EntityManager) 
                em.remove(patient);
            }
            //cerramos con el em la transacción con los datos actualizados
            em.getTransaction().commit();

        } catch (PersistenceException ex) {
            if (em.getTransaction().isActive()) {
                em.getTransaction().rollback();
            }
            throw ex;
        } finally {
            em.close();
        }
    }
    
}
