import type { Room, Patient, RoomStatusDTO, ActionLog } from "../types/models";


//de esta manera nos conectamos al servidor del backend, para hacer las peticiones a la API REST,
//se coloca la ruta que sale en el navegador cuando ejecutas el backend, en este caso es 
// http://localhost:8080/Hospital_AssignmentReact/api el api de detrás se lo ponemos nosotros porque en
// el backend todos los servlets iniciarán con /api luego aquí a esta ruta le añadiremos el endpoint que 
// queremos llamar, por ejemplo para crear una habitación sería 
// http://localhost:8080/Hospital_AssignmentReact/api/rooms porque en el backend el servlet de habitaciones se 
// llama RoomServlet y en la anotación @WebServlet le hemos puesto urlPatterns = {"/api/rooms/*"})
const BASE_URL = "http://localhost:8080/Hospital_AssignmentReact/api";


//-----CREAR HABITACIÓN-----Viene de CreateRoomPage.tsx
//un await fetch es como una petición ajax 
export async function crearHabitacion(room: Room) {
    //`${BASE_URL}/rooms` concatenea la url base con el endpoint de habitaciones del servlet por eso /rooms
  const response = await fetch(`${BASE_URL}/rooms`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(room),
  });


  // El backend devuelve 201(SC_CREATED) si la habitación se ha creado correctamente
  //y en el response viene el feedback en mensaje de habitación creada correctamente con su número y su tipo
  if (response.status === 201) {
    return await response.json();
  } 

  // Si la habitación ya existe, el backend devuelve un 409(SC_CONFLICT) con un mensaje de error
  //que recogemos en la variable msg para mostrarlo en pantalla
  else if (response.status === 409) {
    const msg = await response.json();
    throw new Error(msg);
  } 
  // Para cualquier otro error, lanzamos un error genérico
  else {
    throw new Error("Error inesperado del servidor.");
  }
}

//-----CREAR PACIENTE-----Viene de CreatePatientPage.tsx
export async function crearPaciente(patient: Patient) {
  const response = await fetch(`${BASE_URL}/patients`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patient),
  });

  // Si el backend devuelve 201, significa que el paciente se ha creado correctamente
  //y en el response viene el feedback en mensaje de paciente creado correctamente con su nombre y su nif 
  if (response.status === 201) {
    return await response.json();
  }

  // Si el backend devuelve 409, significa que hay un error controlado del service
  //y recogemos el error en la variable msg que nos devuelve el service para poder mostrarlo en pantalla
  else if (response.status === 409) {
    const msg = await response.json();
    throw new Error(msg);
  }

  // Si el backend devuelve 500, significa que ha habido un error interno
  else if (response.status === 500) {
    const msg = await response.json();
    throw new Error(msg);
  }

  // Para cualquier otro caso mostramos un error genérico
  else {
    throw new Error("Error inesperado del servidor.");
  }
}

//-----LISTAR PACIENTES SIN HABITACIÓN-----Viene de RoomAssignmentPage.tsx
//se pone Promise<Patient[]> porque esta función devuelve una promesa que devuelve un array de pacientes
export async function listarPacientesSinHabitacion(): Promise<Patient[]> {
  const response = await fetch(`${BASE_URL}/patients`);

  // Si el backend devuelve 200, significa que la lista se ha obtenido correctamente
  if (response.status === 200) {
    return await response.json();
  }

  // Si el backend devuelve 500, significa que ha habido un error interno
  else if (response.status === 500) {
    const msg = await response.json();
    throw new Error(msg);
  }

  // Para cualquier otro caso mostramos un error genérico
  else {
    throw new Error("Error obteniendo la lista de pacientes sin habitación.");
  }
}

//-----ASIGNAR HABITACIÓN A PACIENTE-----Viene de RoomAssignmentPage.tsx
// Le pasamos el nif porque es el identificador del paciente que queremos modificar
//nos devuelve del backend una habitación para usar sus atributos en el mensaje de éxito
export async function asignarHabitacionPaciente(nif: string): Promise<Room> {
  const response = await fetch(`${BASE_URL}/patients/${nif}`, {
    method: "PUT",
  });

  // Si el backend devuelve 200, significa que la habitación se ha asignado correctamente
  if (response.status === 200) {
    return await response.json();
  }

  // Si el backend devuelve 409, significa que hay un error controlado desde el service
  else if (response.status === 409) {
    const msg = await response.json();
    throw new Error(msg);
  }

  // Si el backend devuelve 500, significa que hay un error interno de servidor
  else if (response.status === 500) {
    const msg = await response.json();
    throw new Error(msg);
  }

  // Para cualquier otro caso mostramos un error genérico
  else {
    throw new Error("Error asignando habitación al paciente.");
  }
}

//-----LISTAR ESTADO DE HABITACIONES-----Viene de RoomStatusPage.tsx
// Esta función pide al backend el estado actual de todas las habitaciones y la información del 
// paciente asignado si lo hubiera, nos devuelve una lista de objetos RoomStatusDTO con la información
export async function listarEstadoHabitaciones(): Promise<RoomStatusDTO[]> {
  const response = await fetch(`${BASE_URL}/rooms`);

  // Si el backend devuelve 200, significa que hemos recibido la lista correctamente
  if (response.status === 200) {
    return await response.json();
  }

  // Si hay un error interno, mostramos el mensaje que viene del backend
  else if (response.status === 500) {
    const msg = await response.json();
    throw new Error(msg);
  }

  // Para cualquier otro caso mostramos un error genérico
  else {
    throw new Error("Error obteniendo el estado de las habitaciones.");
  }
}

//-----BUSCAR LOGS POR NIF-----Viene de PatientLogPage.tsx
// Esta función pide al backend una lista de logs pasándole el nif del paciente que queremos consultar
// nos devuelve una lista de objetos ActionLog con la información
export async function buscarLogsPorNif(nif: string): Promise<ActionLog[]> {
  const response = await fetch(`${BASE_URL}/logs/${nif}`);

  // Si el backend devuelve 200, recibimos la lista de logs correctamente
  if (response.status === 200) {
    return await response.json();
  }

  // Si el backend devuelve 409, mostramos el error controlado del service
  else if (response.status === 409) {
    const msg = await response.json();
    throw new Error(msg);
  }

  // Si el backend devuelve 400, significa que la petición no tenía nif correcto en la URL
  else if (response.status === 400) {
    throw new Error("Debes indicar un nif para buscar el historial.");
  }

  // Si el backend devuelve 500, mostramos el mensaje del servidor
  else if (response.status === 500) {
    const msg = await response.json();
    throw new Error(msg);
  }

  // Para cualquier otro caso mostramos un error genérico
  else {
    throw new Error("Error buscando el historial del paciente.");
  }
}

//-----LISTAR PACIENTES CON HABITACIÓN-----Viene de PatientDischargePage.tsx
// Esta función pide al backend la lista de pacientes que tienen habitación asignada para mostrarla
// en el select, le colocomaos el with-room después del endpoint patients para cuando entremos al 
//PatientServlet diferenciar por el get si la ruta está vacía pues me traigo los pacientes sin 
//habitación y si después de patients viene with-room pues me traigo los pacientes con habitación
export async function listarPacientesConHabitacion(): Promise<Patient[]> {
  const response = await fetch(`${BASE_URL}/patients/with-room`);

  // Si el backend devuelve 200, recibimos la lista correctamente
  if (response.status === 200) {
    return await response.json();
  }

  // Si hay un error interno, mostramos el mensaje que viene del backend
  else if (response.status === 500) {
    const msg = await response.json();
    throw new Error(msg);
  }

  // Para cualquier otro caso mostramos un error genérico
  else {
    throw new Error("Error obteniendo la lista de pacientes con habitación.");
  }
}

//-----DAR ALTA PACIENTE y LIBERAR HABITACIÓN-----Viene de PatientDischargePage.tsx
// Esta función pide al backend que tramite el alta médica de un paciente y libere su habitación
//en caso de que todo salga bien el backend devuelve un 204(SC_NO_CONTENT) y con eso comprobamos 
//en nuestra página tsx el código 204 para mostrar el mensaje de éxito 
export async function darAltaPaciente(nif: string): Promise<void> {
  const response = await fetch(`${BASE_URL}/patients/${nif}`, {
    method: "DELETE",
  });

  // 204 significa que la operación ha ido bien y no devuelve contenido
  if (response.status === 204) {
    return;
  }

  // Si el backend devuelve 409, mostramos el error controlado del service
  else if (response.status === 409) {
    const msg = await response.json();
    throw new Error(msg);
  }

  // Si el backend devuelve 400, significa que no se ha enviado bien el nif
  else if (response.status === 400) {
    throw new Error("Debes seleccionar un paciente para tramitar el alta médica.");
  }

  // Si el backend devuelve 500, mostramos el error interno
  else if (response.status === 500) {
    const msg = await response.json();
    throw new Error(msg);
  }

  // Para cualquier otro caso mostramos un error genérico
  else {
    throw new Error("Error tramitando el alta médica del paciente.");
  }
}
