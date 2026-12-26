document.addEventListener("DOMContentLoaded", () => {
  const cards = document.querySelectorAll(".card");
  const filterBtns = document.querySelectorAll(".filter-btn");

  // O clique vale no cartão inteiro. Pelo teclado, o botão do título responde a Enter e Espaço
  cards.forEach((card) => {
    card.addEventListener("click", () => toggleCard(card));
  });

  // Marca o cartão como aberto ou fechado, na tela e para o leitor de tela
  const marcarCartao = (card, aberto) => {
    card.classList.toggle("open", aberto);
    card.querySelector(".card-botao").setAttribute("aria-expanded", String(aberto));
  };

  // Adiciona evento de clique para os botões de filtro
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      // Remove a classe 'active' de todos os botões e adiciona ao clicado
      filterBtns.forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-pressed", String(b === btn));
      });

      // Chama a função de filtragem com o valor do data-filter
      const filterValue = btn.getAttribute("data-filter");
      filterCards(filterValue);
    });
  });

  // Função para lidar com o toggle do card
  const toggleCard = (clickedCard) => {
    const isOpen = clickedCard.classList.contains("open");

    // Fecha outros cards abertos
    cards.forEach((otherCard) => {
      if (otherCard !== clickedCard && otherCard.classList.contains("open")) {
        marcarCartao(otherCard, false);
      }
    });

    // Alterna o card clicado
    marcarCartao(clickedCard, !isOpen);
  };

  // Função de filtragem principal
  const filterCards = (filter) => {
    cards.forEach((card) => {
      const tags = card.querySelectorAll(".tag");
      const hasMatchingTag = Array.from(tags).some(
        (tag) => tag.textContent.includes(`#${filter}`)
      );

      // Fecha o card caso ele esteja aberto antes de esconder
      if (card.classList.contains("open")) {
        toggleCard(card);
      }

      if (filter === "all" || hasMatchingTag) {
        card.style.display = ""; // Exibe o card
      } else {
        card.style.display = "none"; // Esconde o card
      }
    });
  };
});