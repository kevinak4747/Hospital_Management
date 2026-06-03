/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.mycompany.hospital_assignmentreact.model;

import jakarta.persistence.Basic;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.NamedQueries;
import jakarta.persistence.NamedQuery;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.io.Serializable;
import java.util.List;

/**
 *
 * @author Kevin
 */
@Entity
@Table(name = "room")
@NamedQueries({
    @NamedQuery(name = "Room.findAll", query = "SELECT r FROM Room r")})
public class Room implements Serializable {

    private static final long serialVersionUID = 1L;
    @Id
    @Basic(optional = false)
    @NotNull
    @Column(name = "id")
    private Integer numberRoom;
    @Basic(optional = false)
    @NotNull
    @Column(name = "monitored")
    private boolean monitored;
    @Basic(optional = false)
    @NotNull
    @Size(min = 1, max = 20)
    @Column(name = "room_type")
    private String roomType;
    //le cambiamos el nombre aquí a room porque se le combiamos al objeto dentro de los atributos de Patient
    @OneToMany(mappedBy = "room")
    private List<Patient> patientList;

    public Room() {
    }

    public Room(Integer numberRoom) {
        this.numberRoom = numberRoom;
    }

    public Room(Integer numberRoom, boolean monitored, String roomType) {
        this.numberRoom = numberRoom;
        this.monitored = monitored;
        this.roomType = roomType;
    }

    public Integer getNumberRoom() {
        return numberRoom;
    }

    public void setNumberRoom(Integer numberRoom) {
        this.numberRoom = numberRoom;
    }

    public boolean getMonitored() {
        return monitored;
    }

    public void setMonitored(boolean monitored) {
        this.monitored = monitored;
    }

    public String getRoomType() {
        return roomType;
    }

    public void setRoomType(String roomType) {
        this.roomType = roomType;
    }

    public List<Patient> getPatientList() {
        return patientList;
    }

    public void setPatientList(List<Patient> patientList) {
        this.patientList = patientList;
    }

    @Override
    public int hashCode() {
        int hash = 0;
        hash += (numberRoom != null ? numberRoom.hashCode() : 0);
        return hash;
    }

    @Override
    public boolean equals(Object object) {
        // TODO: Warning - this method won't work in the case the id fields are not set
        if (!(object instanceof Room)) {
            return false;
        }
        Room other = (Room) object;
        if ((this.numberRoom == null && other.numberRoom != null) || (this.numberRoom != null && !this.numberRoom.equals(other.numberRoom))) {
            return false;
        }
        return true;
    }

    @Override
    public String toString() {
        return "com.mycompany.hospital_assignmentreact.model.Room[ id=" + numberRoom + " ]";
    }
    
}
