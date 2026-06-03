import { useState } from "react";
import { useNavigate } from "react-router";
import { crearPaciente } from "../services/apis";
import type { Patient } from "../types/models";

function CreatePatientPage() {
  // useNavigate permite volver a la página principal cuando se pulse el botón Volver
  const navigate = useNavigate();

  // Guardamos los datos que el usuario va escribiendo en el formulario
  const [formData, setFormData] = useState<Patient>({
    nif: "",
    fullName: "",
    age: 0,
    diagnosis: "",
    monitored: false,
    urgencyLevel: 0,
  });

  // Guardamos los errores para mostrarlos en pantalla
  const [errors, setErrors] = useState<string[]>([]);

  // Guardamos si el paciente se ha creado correctamente
  const [success, setSuccess] = useState(false);

  // Esta función actualiza el formData cada vez que cambia un input o un select
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;

    // Si el campo es monitored, lo tratamos como checkbox porque guarda true o false
    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData({ ...formData, [name]: checked });
    }

    // Si el campo es numérico, convertimos el valor a number como hicimos con habitación
    else if (name === "age" || name === "urgencyLevel") {
      setFormData({ ...formData, [name]: Number(value) });
    }

    // Para los campos de texto guardamos directamente el valor escrito
    else {
      setFormData({ ...formData, [name]: value });
    }
  };

  // Validamos el formulario antes de enviarlo al backend
  const validate = (): string[] => {
    const newErrors: string[] = [];

    if (!formData.nif.trim()) {
      newErrors.push("El NIF es obligatorio.");
    } else if (formData.nif.length !== 9) {
      newErrors.push("El NIF tiene que tener 9 caracteres.");
    }

    if (!formData.fullName.trim()) {
      newErrors.push("El nombre completo es obligatorio.");
    } else if (formData.fullName.length > 80) {
      newErrors.push("El nombre completo no puede tener más de 80 caracteres.");
    }

    if (!formData.age || formData.age <= 0) {
      newErrors.push("La edad es obligatoria y debe ser mayor que 0.");
    } else if (formData.age > 999) {
      newErrors.push("La edad no puede ser mayor que 999.");
    }

    if (!formData.diagnosis.trim()) {
      newErrors.push("El diagnóstico es obligatorio.");
    } else if (formData.diagnosis.length > 50) {
      newErrors.push("El diagnóstico no puede tener más de 50 caracteres.");
    }

    if (
      !formData.urgencyLevel ||
      formData.urgencyLevel < 1 ||
      formData.urgencyLevel > 5
    ) {
      newErrors.push("El nivel de urgencia es obligatorio y debe estar entre 1 y 5.");
    }

    return newErrors;
  };

  // Esta función se ejecuta cuando el usuario pulsa el botón Crear
  const handleSubmit = async (e: React.FormEvent) => {
    // Evitamos que el formulario recargue la página
    e.preventDefault();

    // Limpiamos mensajes anteriores antes de validar y enviar
    setErrors([]);
    setSuccess(false);

    // Validamos los datos antes de llamar al backend
    const validationErrors = validate();

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      // Enviamos el paciente al backend usando la función del api crearPaciente por POST de 
      //PatientServlet no creamos variables porque no necesitamos guardar ningún
      // atributo devuelto , solo el estado de éxito o error
      await crearPaciente(formData);

      // Si todo va bien mostramos el mensaje de éxito
      setSuccess(true);

      // Limpiamos el formulario para poder registrar otro paciente
      setFormData({
        nif: "",
        fullName: "",
        age: 0,
        diagnosis: "",
        monitored: false,
        urgencyLevel: 0,
      });
    } catch (error: any) {
      // Si el backend devuelve un error, lo mostramos en pantalla
      setErrors([error.message]);
    }
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <h2>
            <i className="bi bi-person-plus me-2"></i>
            Nuevo paciente
          </h2>

          {/* Si hay errores los mostramos dentro de una alerta roja */}
          {errors.length > 0 && (
            <div className="alert alert-danger mt-3">
              {errors.map((err, i) => (
                <div key={i}>{err}</div>
              ))}
            </div>
          )}

          {/* Si el paciente se crea correctamente mostramos una alerta verde */}
          {success && (
            <div className="alert alert-success mt-3">
              Paciente creado correctamente.
            </div>
          )}

          <div className="card mt-3">
            <div className="card-body">

              {/* FORMULARIO para crear el paciente, con sus inputs y select controlados por React */}
              <form onSubmit={handleSubmit}>
                {/* Campo para escribir el NIF del paciente */}
                <div className="mb-3">
                  <label htmlFor="nif" className="form-label">
                    NIF
                  </label>

                  <input
                    type="text"
                    className="form-control"
                    id="nif"
                    name="nif"
                    maxLength={9}
                    value={formData.nif}
                    onChange={handleChange}
                  />
                </div>

                {/* Campo para escribir el nombre completo del paciente */}
                <div className="mb-3">
                  <label htmlFor="fullName" className="form-label">
                    Nombre completo
                  </label>

                  <input
                    type="text"
                    className="form-control"
                    id="fullName"
                    name="fullName"
                    maxLength={80}
                    value={formData.fullName}
                    onChange={handleChange}
                  />
                </div>

                {/* Campo numérico para indicar la edad del paciente */}
                <div className="mb-3">
                  <label htmlFor="age" className="form-label">
                    Edad
                  </label>

                  <input
                    type="number"
                    className="form-control"
                    id="age"
                    name="age"
                    min={1}
                    max={999}
                    value={formData.age === 0 ? "" : formData.age}
                    onChange={handleChange}
                  />
                </div>

                {/* Campo para escribir el diagnóstico del paciente */}
                <div className="mb-3">
                  <label htmlFor="diagnosis" className="form-label">
                    Diagnóstico
                  </label>

                  <input
                    type="text"
                    className="form-control"
                    id="diagnosis"
                    name="diagnosis"
                    maxLength={50}
                    value={formData.diagnosis}
                    onChange={handleChange}
                  />
                </div>

                {/* Checkbox para indicar si el paciente necesita monitorización */}
                <div className="mb-3 form-check">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="monitored"
                    name="monitored"
                    checked={formData.monitored}
                    onChange={handleChange}
                  />

                  <label htmlFor="monitored" className="form-check-label">
                    Necesita sistema de monitorización
                  </label>
                </div>

                {/* Select para indicar el nivel de urgencia del paciente */}
                <div className="mb-3">
                  <label htmlFor="urgencyLevel" className="form-label">
                    Nivel de urgencia
                  </label>

                  <select
                    className="form-select"
                    id="urgencyLevel"
                    name="urgencyLevel"
                    value={
                      formData.urgencyLevel === 0 ? "" : formData.urgencyLevel
                    }
                    onChange={handleChange}
                  >
                    <option value="">-- Selecciona un nivel --</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                    <option value="5">5</option>
                  </select>
                </div>

                {/* Botones del formulario */}
                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-success">
                    <i className="bi bi-check-lg me-1"></i>
                    Crear
                  </button>

                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => navigate("/")}
                  >
                    Volver
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CreatePatientPage;