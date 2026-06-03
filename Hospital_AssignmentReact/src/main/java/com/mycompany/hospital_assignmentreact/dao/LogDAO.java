/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.mycompany.hospital_assignmentreact.dao;

import com.mycompany.hospital_assignmentreact.model.ActionLog;
import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityManagerFactory;
import jakarta.persistence.Persistence;
import jakarta.persistence.PersistenceException;
import java.util.List;

/**
 *
 * @author Kevin
 */
public class LogDAO {
    
    //esto siempre va igual
    
    private EntityManagerFactory emf;
    private static LogDAO instance;
    
    public LogDAO () {
        //my_persistence_unit es el name que le hemos puesto en <persistence-unit name="my_persistence_unit">
        //para poder hacer la relación con la persistencia
        emf = Persistence.createEntityManagerFactory("my_persistence_unit");
    }
    
    public static LogDAO getInstance(){
        if(instance == null){
            instance = new LogDAO();
        }
        return instance;
    }
    
    //hasta aquí
    
    //esta manera es para insertar un objeto en la base de datos
    public void insertLog(ActionLog log){
        EntityManager em= emf.createEntityManager();
        try{
            em.getTransaction().begin();
            em.persist(log);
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
    
    // Esta manera es para buscar todos los logs donde en detail contenga el nif del paciente (buscamos por LIKE)
    public List<ActionLog> findLogsByNif(String nifPatientSelected) {
        EntityManager em = emf.createEntityManager();

        try {
            List<ActionLog> allLogsByNif = em.createQuery(
                    "SELECT a FROM ActionLog a " +
                    "WHERE a.detail LIKE :nif " +
                    "ORDER BY a.timestamp",
                    ActionLog.class
            )
            //setParameter es para poner el valor que queremos modificar dentro de la variable después del :(:nif)
            .setParameter("nif", "%" + nifPatientSelected + "%")
            //siempre cerramos con el getResultList después de una consulta para poder construir
            .getResultList();

            return allLogsByNif;

        } finally {
            em.close();
        }
    }
    
   
}
