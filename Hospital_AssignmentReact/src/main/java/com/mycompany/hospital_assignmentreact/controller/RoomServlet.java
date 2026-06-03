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
import com.mycompany.hospital_assignmentreact.dto.RoomStatusDTO;
import com.mycompany.hospital_assignmentreact.exceptions.HospitalException;
import com.mycompany.hospital_assignmentreact.model.Patient;
import com.mycompany.hospital_assignmentreact.model.Room;
import com.mycompany.hospital_assignmentreact.service.HospitalService;
import jakarta.persistence.PersistenceException;
import jakarta.servlet.ServletConfig;
import java.io.IOException;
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

// "/api/rooms/*" es la conoxión que se establecerá con el frontend en la página (api.ts) 
// en el cual le decimos que todas las consultas de las rooms que comiencen por esta ruta las mandes aquí
// el * representa toda las variables que le paseremos con la url como id , nif o cualquier cosa 
@WebServlet(name = "RoomServlet", urlPatterns = {"/api/rooms/*"})
public class RoomServlet extends HttpServlet {
    
    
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
            
            // Aquí recibimos el body del jSon que viene del api de la función crearHabitacion en el cual mandamos el modelo de
            //la interfaz room del modelo el cual hemos rellenado sus valores en el formData del 
            //formulario de dar de alta a habitación en React y lo convertimos en un objeto Room aquí para poder usarlo
            Room room = gson.fromJson(request.getReader(), Room.class);
            // llamamos al método del service que a su vez llamará al DAO para insertar la nueva habitación
            //pero antes comprobaremos que no exista y luego creamos un Log para que quede registrado
            hospitalService.insertRoom(room);
            
            // Devolvemos en un setStatus un response SC_CREATED == #201 en frontend(objeto creado adecuadamente)
            // en react compararemos contra el 201 porque react no entiende por SC_CREATED 
            response.setStatus(HttpServletResponse.SC_CREATED);
            //siempre que hacemos un post o put devolvemos el objeto aunque no lo tengamos que utilizar
            response.getWriter().write(gson.toJson(room));
        } 
        catch (HospitalException ex) {
            // En caso de que la habitación ya exista cuando lo comprobamos en el hospitalService 
            //le mandamos el SC_CONFLICT == 409 en frontend 
            response.setStatus(HttpServletResponse.SC_CONFLICT);
            //aquí catchemos el mensaje de la excepción creada durante el método insertRoom de HospitalService
            response.getWriter().write(gson.toJson(ex.getMessage()));
        } 
        
        catch (PersistenceException ex) {
            
            // Para cualquier otro error genérico de la base de datos(DAO) SC_INTERNAL_SERVER_ERROR == 500
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            response.getWriter().write(gson.toJson("Error intern del servidor: " + ex.getMessage()));
        }
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        try{
            List<RoomStatusDTO> allRoomsDTO = hospitalService.getRoomStatusDTO();

            // Devolvemos el status SC_OK == 200 en Frontend para dar feedback positivo de que devolvemos
            //los datos adecuadamente por get 
            response.setStatus(HttpServletResponse.SC_OK);
            response.getWriter().write(gson.toJson(allRoomsDTO));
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
    public String getServletInfo() {
        return "Api rest de rooms";
    }// </editor-fold>

}
