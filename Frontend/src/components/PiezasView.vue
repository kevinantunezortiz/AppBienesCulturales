<template>
  <div class="container mt-5">
    <RegistroForm
      v-if="piezaParaEditar"
      :pieza-a-editar="piezaParaEditar"
      @pieza-actualizada="onPiezaActualizada"
      @cancelar-edicion="cancelarEdicion"
    />
    
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h2 class="mb-0">Piezas Registradas</h2>
    </div>

    <div v-if="cargando" class="text-center">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Cargando...</span>
      </div>
      <p>Cargando piezas...</p>
    </div>

    <div v-else-if="piezas.length === 0" class="alert alert-info" role="alert">
      No hay piezas registradas.
    </div>

    <div v-else class="row row-cols-1 row-cols-md-3 g-4">
      <div class="col" v-for="pieza in piezas" :key="pieza._id">
        <div class="card h-100">
          <div class="card-body">
            <h5 class="card-title">{{ pieza.nombre }}</h5>
            <p class="card-text">N. de Control: {{ pieza.numero_de_control }}</p>
          </div>
          <div class="card-footer d-flex justify-content-between">
            <button @click="seleccionarParaEditar(pieza)" class="btn btn-primary btn-sm">
              Editar
            </button>
            <button @click="eliminarPieza(pieza._id)" class="btn btn-danger btn-sm">
              Eliminar
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import axios from 'axios';
import RegistroForm from './RegistroForm.vue'; // Importa el componente del formulario

export default {
  name: 'PiezasView',
  components: {
    RegistroForm, // Registra el componente para su uso
  },
  setup() {
    const piezas = ref([]);
    const cargando = ref(true);
    const piezaParaEditar = ref(null); // Estado para controlar qué pieza se edita

    // Carga la lista de piezas desde el backend
    const obtenerPiezas = async () => {
      cargando.value = true;
      try {
        const response = await axios.get('http://localhost:3000/api/piezas');
        piezas.value = response.data;
      } catch (error) {
        console.error("Error al obtener piezas: ", error);
      } finally {
        cargando.value = false;
      }
    };

    // Elimina una pieza y actualiza la lista
    const eliminarPieza = async (id) => {
      if (confirm('¿Estás seguro de que quieres eliminar esta pieza?')) {
        try {
          await axios.delete(`http://localhost:3000/api/piezas/${id}`);
          piezas.value = piezas.value.filter(pieza => pieza._id !== id);
          alert('Pieza eliminada exitosamente.');
        } catch (error) {
          console.error('Error al eliminar la pieza:', error.response ? error.response.data.message : error.message);
          alert('Hubo un error al intentar eliminar la pieza.');
        }
      }
    };

    // Prepara la pieza seleccionada para que se pase al formulario de edición
    const seleccionarParaEditar = (pieza) => {
      piezaParaEditar.value = pieza;
    };

    // Se ejecuta cuando el formulario de edición ha terminado
    const onPiezaActualizada = () => {
      piezaParaEditar.value = null; // Oculta el formulario de edición
      obtenerPiezas(); // Vuelve a cargar la lista para ver el cambio reflejado
    };
    
    // Se ejecuta cuando el usuario cancela la edición
    const cancelarEdicion = () => {
      piezaParaEditar.value = null; // Oculta el formulario
    };

    onMounted(obtenerPiezas);

    return {
      piezas,
      cargando,
      piezaParaEditar,
      eliminarPieza,
      seleccionarParaEditar,
      onPiezaActualizada,
      cancelarEdicion,
    };
  },
};
</script>

<style scoped>
.card-img-top {
  height: 200px;
  object-fit: cover;
}
.card-footer {
  background-color: white;
  border-top: none;
}
</style>