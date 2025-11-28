//Приложение должно отображать список постов, позволять фильтровать
//их по авторам, просматривать отдельный пост с комментариями
//и "создавать" новые посты.

//Технические требования:

//Загрузка данных:

//Сделать запросы к:
///posts (статьи блога)
///users (авторы)
///comments (комментарии)

//Главная страница - лента постов:
//Отобразить карточки постов. В каждой карточке:
//Заголовок поста
//Имя автора (найти по userId)
//Первые 100 символов текста поста + "..."
//Количество комментариев к этому посту
//Кнопка "Читать далее"

//Фильтрация:
//Выпадающий список с авторами (все пользователи)
//При выборе автора показывать только его посты
//Кнопка "Сбросить фильтр" для показа всех постов

//Страница отдельного поста:
//При клике на "Читать далее" или заголовок поста:
//Скрыть ленту постов
//Показать детальную страницу поста
//Отобразить: полный заголовок, полный текст, имя автора
//Список всех комментариев к этому посту (имя комментатора + текст)

//Навигация:
//Кнопка "Назад к ленте" на странице поста
//Заголовок сайта (который всегда ведет на главную)
//Создание нового поста:
//Форма над лентой постов с полями:
//Заголовок (input)
//Текст поста (textarea)
//Выбор автора (select)

//При отправке:
//Добавить новый пост в начало локального массива
//Немедленно отобразить его в ленте
//Очистить форму

//Поиск по постам:
//Поле поиска над лентой
//Поиск работает по заголовку и тексту поста
//Поиск должен работать совместно с фильтром по автору

//API Endpoints:

//https://jsonplaceholder.typicode.com/posts
//https://jsonplaceholder.typicode.com/users
//https://jsonplaceholder.typicode.com/comments

const API_POSTS = "https://jsonplaceholder.typicode.com/posts";
const API_USERS = "https://jsonplaceholder.typicode.com/users";
const API_COMMENTS = "https://jsonplaceholder.typicode.com/comments";

//функция для загрузки всех данных
async function fetchData() {
  try {
    const [posts, users, comments] = await Promise.all([
      fetch(API_POSTS).then((res) => res.json()),
      fetch(API_USERS).then((res) => res.json()),
      fetch(API_COMMENTS).then((res) => res.json()),
    ]);
    if (!posts || !users || !comments) {
      throw new Error("Ошибка при загрузке данных с сервера");
    }

    console.log(posts);
    console.log(users);
    console.log(comments);
    return { posts, users, comments };
  } catch (error) {
    console.error("Error fetching data:", error);
    return { posts: [], users: [], comments: [] };
  }
}
async function initializeApp() {
  const data = await fetchData();
  // Инициализация приложения с полученными данными
  window.allPosts = data.posts; // сохраняем данные глобально для доступа из других функций
  window.allUsers = data.users;
  window.allComments = data.comments;
  populateAuthorFilter(window.allUsers);

  if (!data) return;
  console.log("все данные загружены!", data);
  renderPosts(data.posts, data.users, data.comments);
  setupReadMoreButtons(data.posts, data.users, data.comments);
}

initializeApp();

function renderPosts(posts, users, comments) {
  const container = document.getElementById("posts-list");
  const placeholder = document.getElementById("posts-placeholder");

  // убираем надпись "Загрузка постов..."
  if (placeholder) placeholder.remove();

  container.innerHTML = "";

  posts.forEach((post) => {
    const author = users.find((u) => u.id === post.userId);
    const postComments = comments.filter((c) => c.postId === post.id);

    const card = document.createElement("div");
    card.classList.add("post-card");

    const shortText =
      post.body.length > 100 ? post.body.slice(0, 100) + "..." : post.body;

    card.innerHTML = `
      <h3 class="post-card__title">${post.title}</h3>
      <p class="post-card__author">Автор: <b>${
        author?.name || "Неизвестно"
      }</b></p>
      <p class="post-card__text">${shortText}</p>
      <p class="post-card__comments">Комментарии: ${postComments.length}</p>

      <button class="btn btn--primary read-more" data-id="${post.id}">
        Читать далее
      </button>
    `;

    container.appendChild(card);
  });
}

function setupReadMoreButtons(posts, users, comments) {
  const buttons = document.querySelectorAll(".read-more");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const postId = Number(btn.dataset.id);
      openPostDetail(postId, posts, users, comments);
    });
  });
}

function openPostDetail(postId, posts, users, comments) {
  const post = posts.find((p) => p.id === postId);
  const author = users.find((u) => u.id === post.userId);

  const postDetail = document.getElementById("post-detail");
  const postsView = document.getElementById("posts-view");

  // скрываем ленту постов
  postsView.classList.add("hidden");

  // показываем страницу поста
  postDetail.classList.remove("hidden");

  // подставляем данные
  document.getElementById("detail-title").textContent = post.title;
  document.getElementById("detail-author").textContent =
    author?.name || "Неизвестно";
  document.getElementById("detail-body").textContent = post.body;

  // загружаем комментарии
  function renderComments(postId, comments) {
    const commentsContainer = document.getElementById("comments-list");
    commentsContainer.innerHTML = "";
    const postComments = comments.filter((c) => c.postId === postId);
    if (postComments.length === 0) {
      commentsContainer.innerHTML = "<li> Нет комментариев.</li>";
      return;
    }
    postComments.forEach((comment) => {
      const commentElement = document.createElement("li");
      commentElement.classList.add("comment");
      commentElement.innerHTML = `
        <p class="comment-name"><b>${comment.name}</b></p>
        <p class="comment-email">${comment.email}</p>
        <p class="comment-body">${comment.body}</p>
      `;
      commentsContainer.appendChild(commentElement);
    });
  }

  renderComments(postId, comments);

  document.getElementById("back-to-list").addEventListener("click", () => {
    document.getElementById("post-detail").classList.add("hidden");
    document.getElementById("posts-view").classList.remove("hidden");
  });
}

// Дополнительные функции (фильтрация, поиск, создание постов) будут добавлены здесь
function populateAuthorFilter(users) {
  const authorSelect = document.getElementById("author-filter");
  const createSelect = document.getElementById("new-post-author");

  authorSelect.innerHTML = '<option value="">Все авторы</option>';
  createSelect.innerHTML =
    '<option value="" disabled selected>Выберите автора</option>';

  users.forEach((user) => {
    const option = document.createElement("option");
    option.value = user.id;
    option.textContent = user.name;
    authorSelect.appendChild(option);

    const option2 = option.cloneNode(true);
    createSelect.appendChild(option2);
  });
}

const authorSelect = document.getElementById("author-filter");
authorSelect.addEventListener("change", (e) => {
  const selectedAuthorId = authorSelect.value;

  if (!selectedAuthorId) {
    renderPosts(window.allPosts, window.allUsers, window.allComments);
    setupReadMoreButtons(window.allPosts, window.allUsers, window.allComments);
    return;
  }
  const filteredPosts = window.allPosts.filter(
    (post) => post.userId === Number(selectedAuthorId)
  );
  renderPosts(filteredPosts, window.allUsers, window.allComments);
  setupReadMoreButtons(filteredPosts, window.allUsers, window.allComments);
});
//reset filter
const resetFilterBtn = document.getElementById("reset-filters");
resetFilterBtn.addEventListener("click", () => {
  authorSelect.value = "";
  searchInput.value = "";
  renderPosts(window.allPosts, window.allUsers, window.allComments);
  setupReadMoreButtons(window.allPosts, window.allUsers, window.allComments);
});
//поиск по постам
const searchInput = document.getElementById("search-input");
searchInput.addEventListener("input", () => {
  const query = searchInput.value.toLowerCase();
  const selectedAuthorId = authorSelect.value;
  let filteredPosts = window.allPosts;
  if (selectedAuthorId) {
    filteredPosts = filteredPosts.filter(
      (post) => post.userId === Number(selectedAuthorId)
    );
  }
  filteredPosts = filteredPosts.filter(
    (post) =>
      post.title.toLowerCase().includes(query) ||
      post.body.toLowerCase().includes(query)
  );
  renderPosts(filteredPosts, window.allUsers, window.allComments);
  setupReadMoreButtons(filteredPosts, window.allUsers, window.allComments);
});
// создание нового поста
const newPostForm = document.getElementById("new-post-form");
newPostForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const titleInput = document.getElementById("new-post-title");
  const bodyInput = document.getElementById("new-post-body");
  const authorSelect = document.getElementById("new-post-author");
  const newPost = {
    userId: Number(authorSelect.value),
    id: window.allPosts.length + 1,
    title: titleInput.value,
    body: bodyInput.value,
  };
  window.allPosts.unshift(newPost);
  renderPosts(window.allPosts, window.allUsers, window.allComments);
  setupReadMoreButtons(window.allPosts, window.allUsers, window.allComments);
  newPostForm.reset();
  populateAuthorFilter(window.allUsers);
});
