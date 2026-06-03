import { Link } from "react-router";

function Home() {
  return (
    <div className="container mt-5">
      {/* Cabecera principal de la página de inicio */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          {/* Título principal del hospital */}
          <h1 className="card-title mb-3">
            🏥 Hospital Salud Global
          </h1>

          {/* Descripción corta del servicio que ofrece la aplicación */}
          <p className="card-text text-muted">
            Bienvenido a la aplicación de gestión del Hospital Salud Global.
            Desde aquí se pueden gestionar habitaciones, pacientes, ingresos,
            altas médicas y consultar el historial de los pacientes.
          </p>

          <hr />

          {/* Botones rápidos para acceder a las dos altas principales */}
          <div className="d-flex gap-2 flex-wrap">
            <Link to="/rooms/new" className="btn btn-outline-primary">
              🛏️ Alta de Habitación
            </Link>

            <Link to="/patients/new" className="btn btn-outline-primary">
              👤 Registro de Pacientes
            </Link>
          </div>
        </div>
      </div>

      {/* Tarjetas con las funcionalidades principales de la práctica */}
      <div className="row g-4">
        {/* Funcionalidad 1: crear habitación */}
        <div className="col-md-4">
          <div className="card h-100 shadow-sm border-primary">
            <div className="card-body text-center">
              <h5 className="card-title text-primary">
                Alta de Habitación
              </h5>

              <p className="card-text text-muted small">
                Crear una nueva habitación indicando número, tipo y si tiene
                sistema de monitorización.
              </p>

              <Link to="/rooms/new" className="btn btn-outline-primary btn-sm">
                Crear habitación
              </Link>
            </div>
          </div>
        </div>

        {/* Funcionalidad 2: ver estado de habitaciones */}
        <div className="col-md-4">
          <div className="card h-100 shadow-sm border-info">
            <div className="card-body text-center">
              <h5 className="card-title text-info">
                Estado del Hospital
              </h5>

              <p className="card-text text-muted small">
                Consultar todas las habitaciones y ver cuáles están libres
                u ocupadas.
              </p>

              <Link to="/rooms/status" className="btn btn-outline-info btn-sm">
                Ver estado
              </Link>
            </div>
          </div>
        </div>

        {/* Funcionalidad 3: registrar paciente */}
        <div className="col-md-4">
          <div className="card h-100 shadow-sm border-success">
            <div className="card-body text-center">
              <h5 className="card-title text-success">
                Registro de Pacientes
              </h5>

              <p className="card-text text-muted small">
                Dar de alta un paciente con NIF, nombre, edad, diagnóstico,
                monitorización y nivel de urgencia.
              </p>

              <Link to="/patients/new" className="btn btn-outline-success btn-sm">
                Registrar paciente
              </Link>
            </div>
          </div>
        </div>

        {/* Funcionalidad 4: ingresar paciente en habitación */}
        <div className="col-md-4">
          <div className="card h-100 shadow-sm border-warning">
            <div className="card-body text-center">
              <h5 className="card-title text-warning">
                Asignación de Habitación
              </h5>

              <p className="card-text text-muted small">
                Asignar automáticamente una habitación libre a un paciente
                según sus necesidades.
              </p>

              <Link to="/admissions/new" className="btn btn-outline-warning btn-sm">
                Ingresar paciente
              </Link>
            </div>
          </div>
        </div>

        {/* Funcionalidad 5: alta médica */}
        <div className="col-md-4">
          <div className="card h-100 shadow-sm border-danger">
            <div className="card-body text-center">
              <h5 className="card-title text-danger">
                Alta Médica
              </h5>

              <p className="card-text text-muted small">
                Dar el alta médica a un paciente y dejar disponible su
                habitación.
              </p>

              <Link to="/patients/discharge" className="btn btn-outline-danger btn-sm">
                Tramitar alta
              </Link>
            </div>
          </div>
        </div>

        {/* Funcionalidad 6: historial del paciente */}
        <div className="col-md-4">
          <div className="card h-100 shadow-sm border-secondary">
            <div className="card-body text-center">
              <h5 className="card-title text-secondary">
                Ficha del Paciente
              </h5>

              <p className="card-text text-muted small">
                Consultar el historial completo de un paciente a partir de su
                NIF.
              </p>

              <Link to="/patients/history" className="btn btn-outline-secondary btn-sm">
                Consultar historial
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

//siempre se exporta la página para que pueda ser utilizada en el router de App.tsx
export default Home;