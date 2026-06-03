import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { listarPacientesSinHabitacion, asignarHabitacionPaciente } from "../services/apis";
import type { Patient, Room } from "../types/models";

function RoomAssignmentPage() {
    // useNavigate permite volver a la página principal
    const navigate = useNavigate();

    // Guardamos los pacientes que todavía no tienen habitación asignada
    const [patients, setPatients] = useState<Patient[]>([]);

    // Guardamos la habitación asignada para mostrarla en el mensaje de éxito
    const[assignedRoom, setAssignedRoom] = useState<Room | null>(null);

    // Guardamos el nif del paciente seleccionado en el desplegable
    //la parte de selectedNif guarda el nif y el setSelectedNif lo actualiza 
    const [selectedNif, setSelectedNif] = useState("");

    // Guardamos los errores para mostrarlos en pantalla
    const [errors, setErrors] = useState<string[]>([]);

    // Guardamos el mensaje cuando se asigna la habitación correctamente
    const [success, setSuccess] = useState("");

    // Al cargar la página pedimos los pacientes sin habitación al backend
    // ESTO ES LO PRIMERO QUE HAREMOS CUANDO ENTRAMOS A LA PÁGINA PARA CARGAR LOS PACIENTES SIN ROOM
    useEffect(() => {
        loadPatientsWithoutRoom();
    }, []);

    // Esta función llama a la función del api listarPacientesSinHabitacion que pide al backend 
    // los pacientes que no tienen habitación asignada por GET al PatientServlet
    //por eso creamos una variable data para guardar la lista de pacientes que abajo setearemos
    const loadPatientsWithoutRoom = async () => {
        try {
            setErrors([]);
            
            const data = await listarPacientesSinHabitacion();
            // Si la petición es correcta, guardamos la lista de pacientes en el estado
            //que a su vez lo guardamos en la variable patients para poder mostrarla en el select
            //lo cual de esta manera actualizamos la lista de pacientes setPatients(data)
            setPatients(data);
            } catch (error: any) {
            setErrors([error.message]);
        }
    };

    // Esta FUNCIÓN guarda el NIF DEL PACIENTE SELECCIONADO
    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedNif(e.target.value);
    };

    // Validamos que se haya seleccionado un paciente antes de asignar habitación
    const validate = (): string[] => {
    const newErrors: string[] = [];

    if (!selectedNif) {
        newErrors.push("Debes seleccionar un paciente.");
    }

        return newErrors;
    };

    // Esta FUNCIÓN se ejecuta cuando se pulsa el BOTÓN ASIGNAR HABITACIÓN
    const handleSubmit = async (e: React.FormEvent) => {
        // Evitamos que el formulario recargue la página
        e.preventDefault();

        // Limpiamos mensajes anteriores y la habitación seleccionada antes de volver a validar o enviar
        setErrors([]);
        setSuccess("");
        setAssignedRoom(null);

        // Validamos que se haya seleccionado un paciente
        const validationErrors = validate();
        if (validationErrors.length > 0) {
            setErrors(validationErrors);
            return;
        }

        try {
            //Esta función llama a la función del api asignarHabitacionPaciente que envía el nif al backend 
            //para asignar a un paciente una habitación por PUT al PatientServlet ya que modificaremos
            //su atributo room,
            //aquí abajo creamos una variable room para guardar los atributos de la room seleccionada
            //del backend y poder usar sus atributos en el mensaje de éxito

            const room  = await asignarHabitacionPaciente(selectedNif);

            // Guardamos la habitación asignada en el estado para mostrarla en el mensaje de éxito
            setAssignedRoom(room);

            // Mostramos el mensaje de éxito en react en la opción de success con la información de la 
            // habitación asignada que nos ha devuelto el backend en la variable room que hemos guardado
            setSuccess(`Paciente asignado a la habitación ${room.numberRoom} del tipo ${room.roomType}.`);

            // Limpiamos el select
            setSelectedNif("");

            // VOLVEMOS A CARGAR LOS PACIENTES PENDIENTES
            await loadPatientsWithoutRoom();
        } catch (error: any) {
            setErrors([error.message]);
        }
    };

    return (
        <div className="container mt-5">
        <div className="row justify-content-center">
            <div className="col-md-8">
            <button
                type="button"
                className="btn btn-outline-secondary btn-sm mb-3"
                onClick={() => navigate("/")}
            >
                ← Volver al inicio
            </button>

            <div className="card border-warning shadow-sm">
                <div className="card-header bg-warning fw-bold">
                ⚡ Asignación Automática de Habitación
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

                {/* Si la habitación se asigna correctamente mostramos un mensaje verde */}
                {success && (
                <div className="alert alert-success">
                    {/* Si el success tiene un valor el cual es de éxito lo mostramos aquí */}
                    {success}
                </div>
                )}


                {/* FORMULARIO para escoger el paciente y asignarle una habitación */}
                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label htmlFor="patientNif" className="form-label fw-bold">
                        Paciente
                        </label>

                        <select
                        className="form-select"
                        id="patientNif"
                        name="patientNif"
                        //aquí guardamos el nif del paciente seleccionado en el estado 
                        value={selectedNif}
                        onChange={handleChange}
                        >
                        <option value="">-- Selecciona un paciente --</option>

                        {patients.map((patient) => (
                            //aquí guardamos el nif en el value del option del paciente seleccionado
                            <option key={patient.nif} value={patient.nif}>
                            {patient.fullName} -{" "}
                            {patient.monitored
                                ? "🔴 Requiere Monitor"
                                : "Estándar"}
                            </option>
                        ))}
                        </select>
                    </div>

                    {/* Si no hay pacientes pendientes mostramos un aviso */}
                    {patients.length === 0 && errors.length === 0 && (
                        <div className="alert alert-warning">
                        No hay pacientes pendientes de asignar habitación.
                        </div>
                    )}

                   {/* Este botón envía el formulario para asignar habitación */}
                    <button
                        type="submit"
                        className="btn btn-warning"
                        disabled={patients.length === 0}
                        >
                        Asignar Habitación Ahora
                    </button>

                    <p className="text-muted small mt-3 mb-0">
                        El sistema buscará automáticamente la mejor habitación disponible
                        según los requisitos de monitorización.
                    </p>
                </form>
                </div>
            </div>
            </div>
        </div>
        </div>
    );
}

export default RoomAssignmentPage;