/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.mycompany.hospital_assignmentreact.dao;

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
public class RoomDAO {
    
    //esto siempre va igual
    
    private EntityManagerFactory emf;
    private static RoomDAO instance;
    
    public RoomDAO () {
        //my_persistence_unit es el name que le hemos puesto en <persistence-unit name="my_persistence_unit">
        //para poder hacer la relación con la persistencia
        emf = Persistence.createEntityManagerFactory("my_persistence_unit");
    }
    
    public static RoomDAO getInstance(){
        if(instance == null){
            instance = new RoomDAO();
        }
        return instance;
    }
    
    //hasta aquí
    
     
    //método solo para buscar por PRIMARY KEY de cualquier clase, es la manera de buscar un objeto de base datos
    //si no encuentra ningún objeto devolverá null y por eso el service comprobamos que sea != null
    public Room getRoomByNumberId(Integer numberRoom){
        //siempre tenemos que crear un EntityManager que es quien nos permite las conexiones
        EntityManager em = emf.createEntityManager();
        Room r = em.find(Room.class, numberRoom);
        em.close();
        return r;
    }
    
    
    //esta manera es para insertar un objeto en la base de datos
    public void saveRoom(Room r){
        //siempre tenemos que crear un EntityManager que es quien nos permite las conexiones
        EntityManager em= emf.createEntityManager();
        try{
            em.getTransaction().begin();
            em.persist(r);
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
    
    // Esta manera es para buscar una habitación libre que tenga monitorización
    public Room getMonitoredRoom() {
        EntityManager em = emf.createEntityManager();
        try {
            List<Room> rooms = em.createQuery("SELECT r FROM Room r WHERE r.monitored = true "
                    + "AND r.patientList IS EMPTY",Room.class).getResultList();
            
            if(rooms.isEmpty()) {
                return null;
            }
            //si la lista contiene elementos devolverá el primero pero si está vacía devuelve el null de arriba 
            return rooms.get(0);
        } 
        finally {
            em.close();
        }
    }
    
    // Esta manera es para buscar una habitación libre que no tenga monitorización
    public Room getBasicRoom() {
        EntityManager em = emf.createEntityManager();

        try {
            List<Room> rooms = em.createQuery("SELECT r FROM Room r WHERE r.monitored = false "
                    + "AND r.patientList IS EMPTY",Room.class).getResultList();
            
            if (rooms.isEmpty()) {
                return null;
            }
            
            return rooms.get(0);
        } 
        finally {
            em.close();
        }
    }
    
    // Esta manera es para traer todas las habitaciones de la base de datos 
    public List<Room> getAllRooms() {
        EntityManager em = emf.createEntityManager();

        try {
            return em.createQuery("SELECT r FROM Room r ORDER BY r.numberRoom", Room.class).getResultList();
        } finally {
            em.close();
        }
    }
    
}
