<template>
  <div class="card my-4">
    <div class="card-header bg-primary text-white d-flex justify-content-between align-items-center">
      <span>Editar Pieza: {{ form._id }}</span>
      <button @click="$emit('cancelar-edicion')" class="btn-close btn-close-white"></button>
    </div>
    <div class="card-body">
      <form @submit.prevent="guardarCambios">
        <div class="mb-3">
          <label for="nombre_o_tema" class="form-label">Nombre o Tema</label>
          <input type="text" class="form-control" id="nombre_o_tema" v-model="form.nombre_o_tema" required>
        </div>
        <div class="mb-3">
          <label for="materia_prima" class="form-label">Materia Prima</label>
          <input type="text" class="form-control" id="materia_prima" v-model="form.materia_prima">
        </div>
        <div class="mb-3">
          <label for="cultura" class="form-label">Cultura</label>
          <input type="text" class="form-control" id="cultura" v-model="form.cultura">
        </div>
        <div class="mb-3">
          <label for="procedencia" class="form-label">Procedencia</label>
          <input type="text" class="form-control" id="procedencia" v-model="form.procedencia">
        </div>
        <div class="mb-3">
          <label for="ubicacion" class="form-label">Ubicación</label>
          <input type="text" class="form-control" id="ubicacion" v-model="form.ubicacion">
        </div>
        <div class="mb-3">
          <label for="observaciones" class="form-label">Observaciones</label>
          <textarea class="form-control" id="observaciones" rows="3" v-model="form.observaciones"></textarea>
        </div>
        
        <div class="mb-3">
          <label for="imagen" class="form-label">Subir Imagen</label>
          <input type="file" class="form-control" id="imagen" @change="onFileChange">
        </div>
        
        <div v-if="form.url_imagen" class="mb-3">
          <h6>Vista Previa:</h6>
          <img :src="form.url_imagen" class="img-fluid" alt="Vista previa de la pieza">
        </div>

        <button type="submit" class="btn btn-success me-2">Guardar Cambios</button>
        <button type="button" @click="$emit('cancelar-edicion')" class="btn btn-secondary">Cancelar</button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, defineProps, defineEmits } from 'vue';
import axios from 'axios';

const props = defineProps({
  piezaAEditar: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['pieza-actualizada', 'cancelar-edicion']);

const form = ref({});
const imagen = ref(null);

watch(() => props.piezaAEditar, (nuevaPieza) => {
  if (nuevaPieza) {
    form.value = { ...nuevaPieza };
    // Limpia el campo de archivo al cambiar de pieza
    imagen.value = null;
  }
}, { immediate: true });

// Captura el archivo seleccionado por el usuario
const onFileChange = (event) => {
  imagen.value = event.target.files[0];
};

const guardarCambios = async () => {
  try {
    const formData = new FormData();
    // Añade los campos de texto al FormData
    for (const key in form.value) {
      if (key !== 'url_imagen' && key !== '_id') {
        formData.append(key, form.value[key]);
      }
    }
    // Añade el archivo de la imagen si se seleccionó uno nuevo
    if (imagen.value) {
      formData.append('imagen', imagen.value);
    }

    // La petición debe usar el `FormData`
    await axios.put(`http://localhost:3000/api/piezas/${form.value._id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    emit('pieza-actualizada');
    alert('Pieza actualizada exitosamente.');
  } catch (error) {
    console.error('Error al guardar los cambios:', error.response ? error.response.data.message : error.message);
    alert('Hubo un error al guardar los cambios.');
  }
};
</script>

<style scoped>
.card-header {
  font-weight: bold;
}
.img-fluid {
  max-height: 250px;
  object-fit: contain;
}
</style>