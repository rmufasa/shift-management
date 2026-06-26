<template>
  <div class="page-container">
    <div class="the-filter">
      <div class="search-container">
        <div class="search-icon">
          <!-- A lupa -->
          <span class="lupa-icon">🔍</span>
        </div>
        <input
          type="text"
          v-model="localSearch"
          :placeholder="placeholder"
        />
      </div>

      <div class="v354_558">
        <div class="sort-content">
          <label for="sort" class="v354_714">Ordenar por</label>
          <select id="sort" v-model="localSortBy">
            <option
              v-for="option in sortOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </option>
          </select>
        </div>
      </div>
    </div>
  </div>
</template>


<script>
export default {
  name: "TheFilter",
  props: {
    type: {
      type: String,
      required: true,
      validator: (value) =>
        ["aluno", "uc", "pedido", "pedido-diretor"].includes(value),
    },
    search: String,
    sortBy: String,
    placeholder: {
      type: String,
      default: "Pesquisar...",
    },
  },
  computed: {
    localSearch: {
      get() {
        return this.search;
      },
      set(value) {
        this.$emit("update:search", value);
      },
    },
    localSortBy: {
      get() {
        return this.sortBy;
      },
      set(value) {
        this.$emit("update:sortBy", value);
      },
    },
    sortOptions() {
      switch (this.type) {
        case "aluno":
          return [
            { value: "estatuto", label: "Estatuto" },
            { value: "ano", label: "Ano" },
            { value: "email", label: "Email" },
            { value: "conflito", label: "Conflito" },
          ];
        case "uc":
          return [
            { value: 1, label: "1º Ano" },
            { value: 2, label: "2º Ano" },
            { value: 3, label: "3º Ano" },
          ];
        case "pedido":
          return [
            { value: "unansweredFirst", label: "Não respondidos" },
            { value: "answeredFirst",   label: "Respondidos" }
          ];
        case "pedido-diretor":
          return [
            { value: "classroomId", label: "mudança de sala" },
            { value: "shiftId",     label: "mudança de turno" },
          ];
        default:
          return [];
      }
    },
  },
};
</script>











  