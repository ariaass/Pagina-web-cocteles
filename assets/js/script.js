// --- Cargar tipos de tragos en el menú desplegable ---
async function cargarTipos() {
  const select = document.getElementById("filtroTipo");
  select.innerHTML = `<option value="">-- Selecciona un tipo de trago --</option>`; // limpia antes

  try {
    // Traer tipos de alcohol
    const respTipos = await fetch("https://www.thecocktaildb.com/api/json/v1/1/list.php?a=list");
    const dataTipos = await respTipos.json();

    // Traer categorías
    const respCategorias = await fetch("https://www.thecocktaildb.com/api/json/v1/1/list.php?c=list");
    const dataCategorias = await respCategorias.json();

    // --- Grupo 1: Por tipo de bebida (con alcohol / sin alcohol) ---
    const optGroupAlcohol = document.createElement("optgroup");
    optGroupAlcohol.label = "Por tipo de bebida";
    dataTipos.drinks.forEach(tipo => {
      const val = tipo.strAlcoholic;
      if (val !== "Optional alcohol") { // eliminamos la opción innecesaria
        const option = document.createElement("option");
        option.value = `a=${val.replace(" ", "_")}`;
        option.textContent = (val === "Alcoholic") ? "Con Alcohol" : "Sin Alcohol";
        optGroupAlcohol.appendChild(option);
      }
    });
    select.appendChild(optGroupAlcohol);

    // --- Grupo 2: Por categoría ---
    const optGroupCategoria = document.createElement("optgroup");
    optGroupCategoria.label = "Por categoría";
    dataCategorias.drinks.forEach(cat => {
      const val = cat.strCategory;
      if (val && !val.toLowerCase().includes("unknown")) { // excluye “unknown”
        const option = document.createElement("option");
        option.value = `c=${encodeURIComponent(val)}`;
        option.textContent = val;
        optGroupCategoria.appendChild(option);
      }
    });
    select.appendChild(optGroupCategoria);

  } catch (error) {
    console.error("Error al cargar tipos:", error);
  }
}

// --- Mostrar todos los tragos al abrir la página ---
// --- Mostrar todos los tragos al abrir la página ---
async function mostrarTodosLosTragos() {
  const contenedor = document.getElementById("resultado");
  contenedor.innerHTML = "<p class='text-center text-muted'>Cargando tragos...</p>";

  try {
    // Pedimos la categoría general "Cocktail" (trae muchos resultados)
    const respuesta = await fetch("https://www.thecocktaildb.com/api/json/v1/1/filter.php?c=Cocktail");
    const datos = await respuesta.json();

    if (!datos.drinks || datos.drinks.length === 0) {
      contenedor.innerHTML = "<p class='text-center text-danger'>No se encontraron tragos.</p>";
      return;
    }

    contenedor.innerHTML = "";
    datos.drinks.slice(0, 24).forEach(drink => { // mostramos solo los primeros 24
      const card = document.createElement("div");
      card.classList.add("col-md-3", "mb-4");

      card.innerHTML = `
        <div class="card h-100 shadow-sm">
          <img src="${drink.strDrinkThumb}" class="card-img-top" alt="${drink.strDrink}">
          <div class="card-body text-center">
            <h5 class="card-title">${drink.strDrink}</h5>
            <button class="btn btn-outline-danger btn-sm" onclick="mostrarDetalles('${drink.idDrink}')">
              Ver detalles
            </button>
          </div>
        </div>
      `;
      contenedor.appendChild(card);
    });

  } catch (error) {
    console.error("Error al mostrar tragos iniciales:", error);
    contenedor.innerHTML = "<p class='text-center text-danger'>Error al cargar los tragos iniciales.</p>";
  }
}


// --- Filtrar por tipo ---
async function filtrarPorTipo() {
  const select = document.getElementById("filtroTipo");
  const contenedor = document.getElementById("resultado");
  contenedor.innerHTML = "";

  if (!select || !select.value) {
    contenedor.innerHTML = "<p class='text-center text-muted'>Selecciona un tipo de trago para comenzar.</p>";
    return;
  }

  const filtro = select.value;
  let url = "";

  if (filtro.startsWith("a=")) {
    const tipoAlcohol = filtro.split("=")[1];
    url = `https://www.thecocktaildb.com/api/json/v1/1/filter.php?a=${tipoAlcohol}`;
  } else if (filtro.startsWith("c=")) {
    const categoria = filtro.split("=")[1];
    url = `https://www.thecocktaildb.com/api/json/v1/1/filter.php?c=${categoria}`;
  } else {
    contenedor.innerHTML = "<p class='text-center text-danger'>Filtro inválido.</p>";
    return;
  }

  try {
    const respuesta = await fetch(url);
    const datos = await respuesta.json();

    if (!datos.drinks || datos.drinks.length === 0) {
      contenedor.innerHTML = "<p class='text-center text-danger'>No se encontraron tragos.</p>";
      return;
    }

    contenedor.innerHTML = "";
    datos.drinks.forEach(drink => {
      const card = document.createElement("div");
      card.classList.add("col-md-3", "mb-4");

      card.innerHTML = `
        <div class="card h-100 shadow-sm">
          <img src="${drink.strDrinkThumb}" class="card-img-top" alt="${drink.strDrink}">
          <div class="card-body text-center">
            <h5 class="card-title">${drink.strDrink}</h5>
            <button class="btn btn-outline-danger btn-sm" onclick="mostrarDetalles('${drink.idDrink}')">
              Ver detalles
            </button>
          </div>
        </div>
      `;
      contenedor.appendChild(card);
    });

  } catch (error) {
    console.error("Error al filtrar:", error);
    contenedor.innerHTML = "<p class='text-center text-danger'>Error al obtener los datos. Intenta nuevamente.</p>";
  }
}

// --- Mostrar detalles / tipo de vaso e ingredientes ---
async function mostrarDetalles(idDrink) {
  try {
    const respuesta = await fetch(`https://www.thecocktaildb.com/api/json/v1/1/lookup.php?i=${idDrink}`);
    const datos = await respuesta.json();

    if (!datos.drinks || datos.drinks.length === 0) {
      alert("No se encontraron detalles.");
      return;
    }

    const drink = datos.drinks[0];
    const modalId = `modalDrink_${idDrink}`;

    // Crear lista de ingredientes
    let ingredientesHTML = "<ul class='list-unstyled'>";
    for (let i = 1; i <= 15; i++) {
      const ingrediente = drink[`strIngredient${i}`];
      const medida = drink[`strMeasure${i}`];
      if (ingrediente) {
        ingredientesHTML += `<li>🍸 ${ingrediente} ${medida ? `— <small>${medida}</small>` : ""}</li>`;
      }
    }
    ingredientesHTML += "</ul>";

    // Crear modal
    const modalHTML = `
      <div class="modal fade" id="${modalId}" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered modal-lg">
          <div class="modal-content">
            <div class="modal-header bg-danger text-white">
              <h5 class="modal-title">${drink.strDrink}</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <div class="text-center">
                <img src="${drink.strDrinkThumb}" class="img-fluid rounded mb-3" alt="${drink.strDrink}" style="max-width: 250px;">
              </div>
              <p><strong>Tipo:</strong> ${drink.strAlcoholic || "Desconocido"}</p>
              <p><strong>Categoría:</strong> ${drink.strCategory || "Desconocida"}</p>
              <p><strong>Vaso:</strong> ${drink.strGlass || "No especificado"}</p>
              <hr>
              <h6 class="text-danger fw-bold">Ingredientes:</h6>
              ${ingredientesHTML}
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById(modalId)?.remove(); // Elimina modal anterior si existe
    document.body.insertAdjacentHTML("beforeend", modalHTML);
    new bootstrap.Modal(document.getElementById(modalId)).show();

  } catch (error) {
    console.error("Error al mostrar detalles:", error);
  }
}

// --- Inicialización ---
document.addEventListener("DOMContentLoaded", () => {
  cargarTipos();           // Carga las opciones del filtro
  mostrarTodosLosTragos(); // Muestra tragos desde el inicio
  document.getElementById("btnFiltrar").addEventListener("click", filtrarPorTipo);
});
