/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/JSP_Servlet/Servlet.java to edit this template
 */
package com.mycompany.hospital_assignmentreact.controller;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.JsonDeserializer;
import com.google.gson.JsonPrimitive;
import com.google.gson.JsonSerializer;
import com.mycompany.hospital_assignmentreact.exceptions.HospitalException;
import com.mycompany.hospital_assignmentreact.model.ActionLog;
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
import java.time.LocalDateTime;
import java.util.List;

/**
 *
 * @author Kevin
 */
@WebServlet(name = "LogServlet", urlPatterns = {"/api/logs/*"})
public class LogServlet extends HttpServlet {
    
    private HospitalService hospitalService;
    private Gson gson;

    @Override
    public void init(ServletConfig config) throws ServletException {
        hospitalService = new HospitalService();
        gson = new GsonBuilder()
        .registerTypeAdapter(LocalDateTime.class,
                (JsonSerializer<LocalDateTime>) (src, type, ctx) -> new JsonPrimitive(src.toString()))
        .registerTypeAdapter(LocalDateTime.class,
                (JsonDeserializer<LocalDateTime>) (json, type, ctx) -> LocalDateTime.parse(json.getAsString()))
        .create();
       
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        
        //recogemos el nif del paciente seleccionado durante la búsqueda de sus logs
        String nifPatientSelected = extractNif(request);
        
        if(nifPatientSelected == null){
            //si el nif es null mandamos el SC_BAD_REQUEST == 400 en frontend, de petición incorrecta 
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST); // 400
        }
        
        else{
            try {
                List <ActionLog> allLogsByNif = hospitalService.findAllLogsByNif(nifPatientSelected);
                response.setStatus(HttpServletResponse.SC_OK);
                response.getWriter().write(gson.toJson(allLogsByNif));
            } 
            
            //aquí mostramos los mensajes del HospitalService en caso de que salte una excepción porque
            //el nif no sea adecuado o no exista, le mandamos el SC_CONFLICT == 409 en frontend 
            catch (HospitalException ex) {
                response.setStatus(HttpServletResponse.SC_CONFLICT);
                //aquí catchemos el mensaje de la excepción creada durante el método findAllLogsByNif de HospitalService
                response.getWriter().write(gson.toJson(ex.getMessage()));
            } 

            catch (PersistenceException ex) {
                // Para cualquier otro error genérico de la base de datos SC_INTERNAL_SERVER_ERROR == 500
                response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
                response.getWriter().write(gson.toJson("Error intern del servidor: " + ex.getMessage()));
            }
        }
        
    }
    
    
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
        return "Api rest de logs";
    }// </editor-fold>

}
