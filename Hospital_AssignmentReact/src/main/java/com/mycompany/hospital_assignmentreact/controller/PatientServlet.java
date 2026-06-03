/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/JSP_Servlet/Servlet.java to edit this template
 */
package com.mycompany.hospital_assignmentreact.controller;

import com.google.gson.ExclusionStrategy;
import com.google.gson.FieldAttributes;
import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.JsonDeserializer;
import com.google.gson.JsonPrimitive;
import com.google.gson.JsonSerializer;
import com.mycompany.hospital_assignmentreact.exceptions.HospitalException;
import com.mycompany.hospital_assignmentreact.model.Patient;
import com.mycompany.hospital_assignmentreact.model.Room;
import com.mycompany.hospital_assignmentreact.service.HospitalService;
import jakarta.persistence.PersistenceException;
import jakarta.servlet.ServletConfig;
import java.io.IOException;
import java.io.PrintWriter;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.time.LocalDate;
import java.util.List;

/**
 *
 * @author Kevin
 */

/**
 * API REST per a la gestió d'usuaris.
 *
 * Convencions REST: 
 * GET /api/users → Llista tots els usuaris 
 * GET /api/users/{nif} → Obté un usuari concret
 * POST /api/users → Crea un nou usuari 
 * PUT /api/users/{nif} → Actualitza un usuari existent
 * DELETE /api/users/{nif} → Elimina un usuari Codis que fareu servir a tota l'API
 * : 
 * GET retorna 200 amb les dades
 * POST retorna 201 (Created) amb l'objecte creat 
 * PUT retorna 200 amb l'objecte actualitzat
 * DELETE retorna 204 sense body. 
 * Si alguna cosa no es troba, 404,
 * Si la petició és incorrecta, 400.
 *
 */

// "/api/patients/*" es la conexión que se establecerá con el frontend en la página (api.ts) 
// en el cual le decimos que todas las consultas de los patients que comiencen por esta ruta que las mandes aquí
// el * representa toda las variables que le paseremos con la url como id , nif o cualquier cosa 
@WebServlet(name = "PatientServlet", urlPatterns = {"/api/patients/*"})
public class PatientServlet extends HttpServlet {
    
    private HospitalService hospitalService;
    private Gson gson;
    
    //siempre tenemos que iniciar con este override(init) todas las clases que creemos aquí arriba
    @Override
    public void init(ServletConfig config) throws ServletException {
        hospitalService = new HospitalService();
        gson = new GsonBuilder()
            .registerTypeAdapter(LocalDate.class,
                    (JsonSerializer<LocalDate>) (src, type, ctx) -> new JsonPrimitive(src.toString()))
            .registerTypeAdapter(LocalDate.class,
                    (JsonDeserializer<LocalDate>) (json, type, ctx) -> LocalDate.parse(json.getAsString()))
            .setExclusionStrategies(new ExclusionStrategy() {
                @Override
                public boolean shouldSkipField(FieldAttributes f) {
                    // Exclou el camp 'user' de Task i 'taskList' de User
                    return f.getName().equals("room") || f.getName().equals("patientList");
                }

                @Override
                public boolean shouldSkipClass(Class<?> clazz) {
                    return false;
                }
            })
            .create();
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        try {
            
            Patient patient = gson.fromJson(request.getReader(), Patient.class);
            hospitalService.insertPatient(patient);
            
            response.setStatus(HttpServletResponse.SC_CREATED);
            response.getWriter().write(gson.toJson(patient));
        }
        //aquí mostramos los mensajes del HospitalService en caso de que salte una excepción porque
        //el nif no sea adecuado o no exista, le mandamos el SC_CONFLICT == 409 en frontend durante el método insertPatient 
        catch (HospitalException ex) {
            response.setStatus(HttpServletResponse.SC_CONFLICT);
            response.getWriter().write(gson.toJson(ex.getMessage()));
        } 
        
        catch (PersistenceException ex) {
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            response.getWriter().write(gson.toJson("Error intern del servidor: " + ex.getMessage()));
        }
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        
        try {
            // pathInfo recoge lo que viene después de /api/patients
            // /api/patients, pathInfo puede ser null o /
            // /api/patients/with-room -> pathInfo será /with-room
            String pathInfo = request.getPathInfo();

            // Si viene /with-room, devolvemos pacientes que ya tienen habitación asignada
            if (pathInfo != null && pathInfo.equals("/with-room")) {
                List<Patient> patientsWithRoom = hospitalService.getPatientsWithRoom();

                response.setStatus(HttpServletResponse.SC_OK);
                response.getWriter().write(gson.toJson(patientsWithRoom));
            }

            // Si no viene ruta extra, mantenemos el GET que ya teníamos
            // Este se usa para traer pacientes sin habitación

            else{
                List<Patient> patientsWithOutRoom = hospitalService.getPatientsWithoutRoom();

                // Devolvemos el status SC_OK == 200 en Frontend para dar feedback positivo de que devolvemos
                //los datos adecuadamente por get 
                response.setStatus(HttpServletResponse.SC_OK);
                response.getWriter().write(gson.toJson(patientsWithOutRoom));
            }
        }
        catch(PersistenceException ex) {
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            response.getWriter().write(gson.toJson("Error intern del servidor: " + ex.getMessage()));
        } 
        catch(Exception ex) {
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            response.getWriter().write(gson.toJson("Error inesperat del servidor: " + ex.getMessage()));
        }
    }
    
    @Override
    protected void doPut(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        
        //recogemos el nif del paciente seleccionado durante el formulario de asignar habitación
        String nifPatientSelected = extractNif(request);
        
        if(nifPatientSelected == null){
            //si el nif es null mandamos el SC_BAD_REQUEST == 400 en frontend, de petición incorrecta 
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST); // 400
        }
        
        else{
            try {
                Room roomAssign = hospitalService.assignRoomToPatient(nifPatientSelected);
                response.setStatus(HttpServletResponse.SC_OK);
                response.getWriter().write(gson.toJson(roomAssign));
            } 
            catch (HospitalException ex) {
                // En caso de que no queden habitaciones disponibles sencillas o no hayan monotorizadas  
                //dependiendo de que si lo requiere o no cuando lo comprobamos en el hospitalService 
                //le mandamos el SC_CONFLICT == 409 en frontend que salta el mensaje del hospitalService,
                response.setStatus(HttpServletResponse.SC_CONFLICT);
                //aquí catchemos el mensaje de la excepción creada durante el método insertRoom de HospitalService
                response.getWriter().write(gson.toJson(ex.getMessage()));
            } 

            catch (PersistenceException ex) {
                // Para cualquier otro error genérico de la base de datos SC_INTERNAL_SERVER_ERROR == 500
                response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
                response.getWriter().write(gson.toJson("Error intern del servidor: " + ex.getMessage()));
            }
        }
        
    }

    @Override
    protected void doDelete(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        
        //recogemos el nif del paciente seleccionado durante el formulario de asignar habitación
        String nifPatientSelected = extractNif(request);
        
        if(nifPatientSelected == null){
            //si el nif es null mandamos el SC_BAD_REQUEST == 400 en frontend, de petición incorrecta 
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST); // 400
        }
        
        else{
            try {
                hospitalService.deletePatient(nifPatientSelected);
                // la diferencia entre el SC_NO_CONTENT == 204 y el SC_OK == 200 es que el primero lo usamos 
                //para el delete y no devolvemos datos y 
                //el SC_OK para consultar por el get en el cual nos traemos datos
                response.setStatus(HttpServletResponse.SC_NO_CONTENT);
            } 
            catch (HospitalException ex) {
                // En caso de que no queden habitaciones disponibles sencillas o no hayan monotorizadas  
                //dependiendo de que si lo requiere o no cuando lo comprobamos en el hospitalService 
                //le mandamos el SC_CONFLICT == 409 en frontend que salta el mensaje del hospitalService,
                response.setStatus(HttpServletResponse.SC_CONFLICT);
                //aquí catchemos el mensaje de la excepción creada durante el método insertRoom de HospitalService
                response.getWriter().write(gson.toJson(ex.getMessage()));
            } 

            catch (PersistenceException ex) {
                // Para cualquier otro error genérico de la base de datos SC_INTERNAL_SERVER_ERROR == 500
                response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
                response.getWriter().write(gson.toJson("Error intern del servidor: " + ex.getMessage()));
            }
        }
        
    }
    
    
    
    
    //esto se utiliza para extraer los valores que querramos recoger de la base de datos , en nuestro 
    //caso trasnformamos de string a string , si necesitamos Integer le hacemos un parseInt al return
    private String extractNif(HttpServletRequest request) {
        String pathInfo = request.getPathInfo();
        if (pathInfo == null || pathInfo.equals("/")) {
            return null;
        }
        try {
            return pathInfo.substring(1);
        } catch (NumberFormatException e) {
            return null;
        }
    }
    
    

    
    
    
    
    
    
    
    
    
    
    @Override
    public String getServletInfo() {
        return "Api rest de patients";
    }// </editor-fold>

}
