import { useState } from "react";
import { useNavigate } from "react-router";
import { buscarLogsPorNif } from "../services/apis";
import type { ActionLog } from "../types/models";

function PatientLogPage() {
    // useNavigate permite volver a la página principal
    const navigate = useNavigate();

    // Guardamos el nif escrito en el formulario
    const [nif, setNif] = useState("");

    // Guardamos la lista de logs encontrada
    const [logs, setLogs] = useState<ActionLog[]>([]);

    // Guardamos los errores para mostrarlos en pantalla
    const [errors, setErrors] = useState<string[]>([]);

    // Guardamos si ya se ha realizado una búsqueda
    const [searched, setSearched] = useState(false);

    // Esta función actualiza el nif cuando el usuario escribe
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setNif(e.target.value.toUpperCase());
    };

    // Validamos antes de llamar al backend
    const validate = (): string[] => {
        const newErrors: string[] = [];

        if (!nif.trim()) {
            newErrors.push("Debes indicar un nif para buscar el historial.");
        }

        return newErrors;
    };

    // Esta función se ejecuta al pulsar el botón de buscar
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Limpiamos mensajes y resultados anteriores antes de buscar
        setErrors([]);
        setLogs([]);
        setSearched(false);

        const validationErrors = validate();
        if (validationErrors.length > 0) {
            setErrors(validationErrors);
            return;
        }

        try {
            // Esta función llama a la función del api buscarLogsPorNif que pide al backend los logs 
            //de un paciente por GET al LogServlet usando el nif escrito en el formulario en esta página y 
            //cuando regresa del backend con una lista de objetos ActionLog con la información de cada log 
            //los guardamos en la variable data para luego setearla en la variable
            // en el estado logs y mostrarla en la tabla del return
            const data = await buscarLogsPorNif(nif.trim());

            // Guardamos los logs devueltos por el backend
            setLogs(data);

            // Marcamos que ya se ha hecho una búsqueda
            setSearched(true);
        } catch (error: any) {
            setErrors([error.message]);
        }
    };

    return (
        <div className="container mt-5">
            <div className="row justify-content-center">
                <div className="col-md-9">
                    <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm mb-3"
                        onClick={() => navigate("/")}
                    >
                        ← Volver al inicio
                    </button>

                    <div className="card border-info shadow-sm">
                        <div className="card-header bg-info text-white fw-bold">
                            🔍 Ficha Paciente - Historial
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

                            {/* Esta es la parte del formulario de búsqueda */}
                            <form onSubmit={handleSubmit}>
                                <div className="row g-2 align-items-end">
                                    <div className="col-md-10">
                                        <label htmlFor="nif" className="form-label fw-bold">
                                            NIF del paciente
                                        </label>

                                        <input
                                            type="text"
                                            className="form-control"
                                            id="nif"
                                            name="nif"
                                            maxLength={9}
                                            value={nif}
                                            onChange={handleChange}
                                            placeholder="Escriba el NIF del paciente a consultar"
                                        />
                                    </div>

                                    <div className="col-md-2">
                                        <button type="submit" className="btn btn-info text-white w-100">
                                            Consultar
                                        </button>
                                    </div>
                                </div>
                            </form>


                            {/* Si ya se buscó y no hay logs, mostramos aviso */}
                            {searched && logs.length === 0 && errors.length === 0 && (
                                <div className="alert alert-warning mt-3">
                                    No hay historial para este paciente.
                                </div>
                            )}

                            {/* Si hay logs, mostramos en una tabla */}
                            {logs.length > 0 && (
                                <table className="table table-bordered table-hover align-middle mt-4">
                                    <thead className="table-primary">
                                        <tr>
                                            <th>ID</th>
                                            <th style={{ minWidth: "180px" }}>Data i Hora</th>
                                            <th>Acció</th>
                                            <th>Detall</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {/* Recorremos los logs y mostramos cada registro en una fila */}
                                        {logs.map((log) => (
                                            <tr key={log.idLog}>
                                                <td>{log.idLog}</td>
                                                <td style={{ whiteSpace: "nowrap" }}>{log.timestamp}</td>
                                                {/* Estas comprobaciones del log.action son para poder poner
                                                un color diferente por acción con el badge */}
                                                <td>
                                                    <span
                                                        className={
                                                            log.action === "ALTA_PAC"
                                                                ? "badge bg-primary"
                                                                : log.action === "INGR_PAC"
                                                                ? "badge bg-warning text-dark"
                                                                : log.action === "ALTA_MED"
                                                                ? "badge bg-success"
                                                                : "badge bg-secondary"
                                                        }
                                                    >
                                                        {log.action}
                                                    </span>
                                                </td>
                                                <td>{log.detail}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default PatientLogPage;