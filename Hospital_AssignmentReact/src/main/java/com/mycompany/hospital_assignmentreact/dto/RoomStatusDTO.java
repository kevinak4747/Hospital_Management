/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.mycompany.hospital_assignmentreact.dto;

/**
 *
 * @author Kevin
 */
public class RoomStatusDTO {
    private Integer numberRoom;
    private String roomType;
    private boolean monitored;
    private String status;
    private String patientInfo;
    
    public RoomStatusDTO() {
        
    }

    public RoomStatusDTO(Integer numberRoom, String roomType, boolean monitored, String status, String patientInfo) {
        this.numberRoom = numberRoom;
        this.roomType = roomType;
        this.monitored = monitored;
        this.status = status;
        this.patientInfo = patientInfo;
    }

    public Integer getNumberRoom() {
        return numberRoom;
    }

    public void setNumberRoom(Integer numberRoom) {
        this.numberRoom = numberRoom;
    }

    public String getRoomType() {
        return roomType;
    }

    public void setRoomType(String roomType) {
        this.roomType = roomType;
    }

    public boolean isMonitored() {
        return monitored;
    }

    public void setMonitored(boolean monitored) {
        this.monitored = monitored;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getPatientInfo() {
        return patientInfo;
    }

    public void setPatientInfo(String patientInfo) {
        this.patientInfo = patientInfo;
    }
    
    
    
}
