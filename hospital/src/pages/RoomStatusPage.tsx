import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { listarEstadoHabitaciones } from "../services/apis";
import type { RoomStatusDTO } from "../types/models";

function RoomStatusPage() {
    // useNavigate permite volver a la página principal
    const navigate = useNavigate();

    // Guardamos la lista de habitaciones con su estado actual
    const [rooms, setRooms] = useState<RoomStatusDTO[]>([]);

    // Guardamos los errores para mostrarlos en pantalla
    const [errors, setErrors] = useState<string[]>([]);

    // Al cargar la página pedimos al backend el estado de las habitaciones
    useEffect(() => {
        loadAllRooms();
    }, []);

    // Esta función llama a la función del api listarEstadoHabitaciones que pide al backend 
    // en que estado se encuentran las habitaciones por GET al RoomServlet
    //por eso creamos una variable data para guardar la lista de habitaciones que nos ha devuelto del backend
    //mediante una lista de objetos RoomStatusDTO que abajo setearemos en el estado rooms para
    //mostrarla en la tabla  

    const loadAllRooms = async () => {
        try {
            setErrors([]);

            // Recogemos la lista de habitaciones que devuelve el backend
            const data = await listarEstadoHabitaciones();

            // Guardamos la lista en el estado para poder mostrarla en la tabla
            setRooms(data);
        } catch (error: any) {
            setErrors([error.message]);
        }
    };

    return (
        <div className="container mt-5">
            <button
                type="button"
                className="btn btn-outline-secondary btn-sm mb-3"
                onClick={() => navigate("/")}
            >
                ← Volver al inicio
            </button>

            <div className="card shadow-sm">
                <div className="card-header bg-info text-white fw-bold">
                    Estado actual de las habitaciones
                </div>

                <div className="card-body">
                    {/* Si hay errores los mostramos dentro de una alerta roja */}
                    {errors.length > 0 && (
                        <div className="alert alert-danger">
                            {errors.map((err, i) => (
                                <div key={i}>{err}</div>
                            ))}
                        </div>
                    )}

                    {/* Si no hay habitaciones mostramos un aviso */}
                    {rooms.length === 0 && errors.length === 0 && (
                        <div className="alert alert-warning">
                            No hay habitaciones registradas.
                        </div>
                    )}

                    {/* Si hay habitaciones las mostramos en una tabla */}
                    {rooms.length > 0 && (
                        <table className="table table-bordered table-hover align-middle">
                            <thead className="table-primary">
                                <tr>
                                    <th>Número</th>
                                    <th>Tipo</th>
                                    <th>Monitorización</th>
                                    <th>Estado</th>
                                    <th>Paciente</th>
                                </tr>
                            </thead>

                            <tbody>
                                {/*Siempre recorremos las listas con map para crear una fila en este caso por 
                                cada habitación.La key ayuda a React a identificar cada fila de forma única*/}
                                {rooms.map((room) => (
                                    //separo cada atributo por td para mostrarlo en una columna diferente
                                    <tr 
                                        key={room.numberRoom}
                                        //esto es por si está ocupada banda entera roja sino verde 
                                        className={room.status === "Ocupada" ? "table-danger" : "table-success"}
                                        >

                                        <td>{room.numberRoom}</td>

                                        <td>{room.roomType}</td>

                                        <td>
                                            {/*si está monotizado check sino X */}
                                            {room.monitored ? (<i className="bi bi-check-square-fill"></i>) :
                                             (<i className="bi bi-x-lg"></i>)}
                                        </td>

                                        <td>
                                            {/*si está libre muestra badge success, sino badge danger */}
                                            {room.status === "Lliure" ? (
                                                <span className="badge bg-success">
                                                    Lliure
                                                </span>
                                            ) : (
                                                <span className="badge bg-danger">
                                                    Ocupada
                                                </span>
                                            )}
                                        </td>

                                        <td>{room.patientInfo}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}

export default RoomStatusPage;