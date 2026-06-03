import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { darAltaPaciente, listarPacientesConHabitacion } from "../services/apis";
import type { Patient } from "../types/models";

function PatientDischargePage() {
    // useNavigate permite volver a la página principal
    const navigate = useNavigate();

    // Guardamos los pacientes que tienen habitación asignada
    const [patients, setPatients] = useState<Patient[]>([]);

    // Guardamos el nif del paciente seleccionado en el desplegable
    const [selectedNif, setSelectedNif] = useState("");

    // Guardamos los errores para mostrarlos en pantalla
    const [errors, setErrors] = useState<string[]>([]);

    // Guardamos el mensaje cuando el alta médica se tramita correctamente
    const [success, setSuccess] = useState("");

    // Al cargar la página pedimos los pacientes con habitación al backend
    useEffect(() => {
        loadPatientsWithRoom();
    }, []);

    // Esta función llama al api listarPacientesConHabitacion para pedir al backend
    // los pacientes que tienen habitación asignada
    const loadPatientsWithRoom = async () => {
        try {
            setErrors([]);

            const data = await listarPacientesConHabitacion();

            // Guardamos la lista en el estado para mostrarla en el select
            setPatients(data);
        } catch (error: any) {
            setErrors([error.message]);
        }
    };

    // Esta FUNCIÓN guarda el NIF DEL PACIENTE SELECCIONADO
    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedNif(e.target.value);
    };

    // Validamos que se haya seleccionado un paciente antes de tramitar el alta médica debajo de esta función
    const validate = (): string[] => {
        const newErrors: string[] = [];

        if (!selectedNif) {
            newErrors.push("Debes seleccionar un paciente.");
        }

        return newErrors;
    };

    // Esta FUNCIÓN se ejecuta cuando se pulsa el BOTÓN DAR ALTA MÉDICA
    const handleSubmit = async (e: React.FormEvent) => {
        // Evitamos que el formulario recargue la página
        e.preventDefault();

        // Limpiamos mensajes anteriores
        setErrors([]);
        setSuccess("");

        // Validamos que se haya seleccionado un paciente
        const validationErrors = validate();
        if (validationErrors.length > 0) {
            setErrors(validationErrors);
            return;
        }

        try {
            // Enviamos el nif seleccionado al backend para tramitar el alta médica
            await darAltaPaciente(selectedNif);

            // Mostramos mensaje de éxito
            setSuccess("Alta médica tramitada correctamente.");

            // Limpiamos el select
            setSelectedNif("");

            // VOLVEMOS A CARGAR LOS PACIENTES QUE TIENEN HABITACIÓN ASIGNADA
            await loadPatientsWithRoom();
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

                    <div className="card border-danger shadow-sm">
                        <div className="card-header bg-danger text-white fw-bold">
                            Alta médica de paciente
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

                            {/* Si el alta médica se tramita correctamente mostramos un mensaje verde */}
                            {success && (
                                <div className="alert alert-success">
                                    {success}
                                </div>
                            )}
                                {/* FORMULARIO para escoger el paciente y tramitar el alta médica */}
                                <form onSubmit={handleSubmit}>
                                    <div className="mb-3">
                                        <label htmlFor="patientNif" className="form-label fw-bold">
                                            Paciente
                                        </label>

                                        <select
                                            className="form-select"
                                            id="patientNif"
                                            name="patientNif"
                                            value={selectedNif}
                                            onChange={handleChange}
                                        >
                                            <option value="">-- Selecciona un paciente --</option>

                                            {patients.map((patient) => (
                                                <option key={patient.nif} value={patient.nif}>
                                                    {patient.fullName} - {patient.nif}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Si no hay pacientes con habitación mostramos un aviso */}
                                    {patients.length === 0 && errors.length === 0 && (
                                        <div className="alert alert-warning">
                                            No hay pacientes con habitación asignada.
                                        </div>
                                    )}

                                    {/* Este botón envía el formulario para tramitar el alta médica */}
                                    <button
                                        type="submit"
                                        className="btn btn-danger"
                                        disabled={patients.length === 0}
                                    >
                                        Dar alta médica
                                    </button>

                                    <p className="text-muted small mt-3 mb-0">
                                        Al dar de alta al paciente, se liberará la habitación asignada y quedará disponible para otro paciente.
                                    </p>
                                </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default PatientDischargePage;