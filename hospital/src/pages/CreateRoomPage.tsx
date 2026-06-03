import { useState } from "react";
import { useNavigate } from "react-router";
import { crearHabitacion } from "../services/apis";
import type { Room } from "../types/models";

function CreateRoomPage() {
  // useNavigate lo usamos para volver a otra página, por ejemplo al Home
  const navigate = useNavigate();

  // Definimos los datos del formulario de habitación
  // Estos datos se irán actualizando cada vez que el usuario escriba o cambie una opción
  const [formData, setFormData] = useState<Room>({
    numberRoom: 0,
    roomType: "",
    monitored: false,
  });

  // Guardamos los errores para poder mostrarlos en pantalla
  const [errors, setErrors] = useState<string[]>([]);

  // Controlamos si la habitación se ha creado correctamente
  const [success, setSuccess] = useState(false);

  // Esta función recoge los cambios de los inputs y del select
  // El name indica qué campo del formData se tiene que modificar y el value es el nuevo valor 
  // que se le asignará a ese campo
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;

    // Si el campo es monitored, lo tratamos como checkbox porque guarda true o false
    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData({ ...formData, [name]: checked });
    }

    // Si el campo es numberRoom, convertimos el valor a número antes de guardarlo
    else if (name === "numberRoom") {
      setFormData({ ...formData, [name]: Number(value) });
    }

    // Para el resto de campos guardamos directamente el texto seleccionado o escrito
    else {
      setFormData({ ...formData, [name]: value });
    }
  };

  // Validamos los datos antes de enviarlos al backend
  const validate = (): string[] => {
    const newErrors: string[] = [];

    if (!formData.numberRoom || formData.numberRoom <= 0) {
      newErrors.push("El número de habitación es obligatorio y debe ser mayor que 0.");
    }

    if (!formData.roomType.trim()) {
      newErrors.push("El tipo de habitación es obligatorio.");
    }

    return newErrors;
  };

  // Esta función se ejecuta cuando el usuario pulsa el botón de crear
  const handleSubmit = async (e: React.FormEvent) => {
    // Evitamos que el formulario recargue la página
    e.preventDefault();

    // Limpiamos mensajes anteriores antes de volver a validar o enviar
    setErrors([]);
    setSuccess(false);

    // Validamos el formulario antes de llamar al backend
    const validationErrors = validate();

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      // Llamamos a la función del api crearHabitacion para enviar la habitación al backend
      //por POST de RoomServlet no creamos variables porque no necesitamos guardar ningún atributo devuelto,
      // solo el estado de éxito o error
      await crearHabitacion(formData);

      // Si todo va bien mostramos el mensaje de éxito
      setSuccess(true);

      // Limpiamos el formulario para poder crear otra habitación
      setFormData({
        numberRoom: 0,
        roomType: "",
        monitored: false,
      });
    } catch (error: any) {
      // Si el backend devuelve un error lo guardamos para mostrarlo en pantalla
      setErrors([error.message]);
    }
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <h2>
            <i className="bi bi-door-open me-2"></i>
            Nueva habitación
          </h2>

          {/* Si hay errores, los mostramos todos dentro de una alerta */}
          {errors.length > 0 && (
            <div className="alert alert-danger mt-3">
              {errors.map((err, i) => (
                <div key={i}>{err}</div>
              ))}
            </div>
          )}

          {/* Si success es true, mostramos el mensaje de éxito */}
          {success && (
            <div className="alert alert-success mt-3">
              Habitación creada correctamente
            </div>
          )}

          <div className="card mt-3">
            <div className="card-body">
              
              {/* FORMULARIO para crear la habitación, con sus inputs y select controlados por React */}
              <form onSubmit={handleSubmit}>
                {/* Campo para indicar el número de la habitación */}
                <div className="mb-3">
                  <label htmlFor="numberRoom" className="form-label">
                    Número de habitación
                  </label>

                  <input
                    type="number"
                    className="form-control"
                    id="numberRoom"
                    name="numberRoom"
                    min={1}
                    value={formData.numberRoom === 0 ? "" : formData.numberRoom}
                    onChange={handleChange}
                  />

                  <div className="form-text">
                    El número no puede repetirse
                  </div>
                </div>

                {/* Campo para seleccionar el tipo de habitación */}
                <div className="mb-3">
                  <label htmlFor="roomType" className="form-label">
                    Tipo de habitación
                  </label>

                  <select
                    className="form-select"
                    id="roomType"
                    name="roomType"
                    value={formData.roomType}
                    onChange={handleChange}
                  >
                    <option value="">-- Selecciona un tipo --</option>
                    <option value="UCI">UCI</option>
                    <option value="QUIRURGICA">QUIRURGICA</option>
                    <option value="NORMAL">NORMAL</option>
                    <option value="AILLAMENT">AILLAMENT</option>
                  </select>
                </div>

                {/* Checkbox para indicar si la habitación tiene monitorización */}
                <div className="mb-3 form-check">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="monitored"
                    name="monitored"
                    // Para el checkbox, el value lo controlamos con checked porque es un booleano
                    checked={formData.monitored}
                    onChange={handleChange}
                  />

                  <label htmlFor="monitored" className="form-check-label">
                    Tiene sistema de monitorización
                  </label>
                </div>

                {/* Botones principales del formulario */}
                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-success">
                    <i className="bi bi-check-lg me-1"></i>
                    Crear
                  </button>

                  <button
                    type="button"
                    className="btn btn-secondary"
                    // Al hacer clic en este botón, volvemos a la página de inicio usando useNavigate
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

//siempre se exporta la página para que pueda ser utilizada en el router de App.tsx
export default CreateRoomPage;