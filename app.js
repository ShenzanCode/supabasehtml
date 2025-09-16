
// Replace with your own values from Supabase Project Settings → API
const SUPABASE_URL = "https://jskublncgvtopqiwbxcq.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Impza3VibG5jZ3Z0b3BxaXdieGNxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg1ODI3NTYsImV4cCI6MjA2NDE1ODc1Nn0.GZrwQQNiYXJkKLdH7GNFtwiUKqKtRjE9wvyNtYAIU-I";

// Initialize Supabase client
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

//
// ===== UI Navigation =====
//
function showSignup() {
  document.getElementById("signup-page").classList.remove("hidden");
  document.getElementById("login-page").classList.add("hidden");
  document.getElementById("todo-page").classList.add("hidden");
}

function showLogin() {
  document.getElementById("signup-page").classList.add("hidden");
  document.getElementById("login-page").classList.remove("hidden");
  document.getElementById("todo-page").classList.add("hidden");
}

function showTodos() {
  document.getElementById("signup-page").classList.add("hidden");
  document.getElementById("login-page").classList.add("hidden");
  document.getElementById("todo-page").classList.remove("hidden");
}

//
// ===== Auth =====
//
async function signUpUser() {
  const email = document.getElementById("signup-email").value;
  const password = document.getElementById("signup-password").value;

  const { error } = await supabase.auth.signUp({ email, password });

  if (error) {
    alert("❌ Sign Up failed: " + error.message);
  } else {
    alert("✅ Sign Up successful! Please login.");
    showLogin();
  }
}

async function loginUser() {
  const email = document.getElementById("login-email").value;
  const password = document.getElementById("login-password").value;

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    alert("❌ Login failed: " + error.message);
  } else {
    alert("✅ Login successful!");
    showTodos();
    getTodos();
  }
}

async function logoutUser() {
  await supabase.auth.signOut();
  alert("👋 Logged out");
  showLogin();
}

//
// ===== Todos =====
//
async function addTodo() {
  const task = document.getElementById("new-task").value;
  if (!task) return alert("Please enter a task!");

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return alert("You must login first!");

  const { error } = await supabase.from("todos").insert([{ task, user_id: user.id }]);

  if (error) {
    alert("❌ Error adding todo: " + error.message);
  } else {
    document.getElementById("new-task").value = "";
    getTodos();
  }
}

async function getTodos() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  const { data, error } = await supabase
    .from("todos")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const list = document.getElementById("todo-list");
  list.innerHTML = "";

  if (error) {
    console.error(error);
    return;
  }

  data.forEach(todo => {
    const li = document.createElement("li");
    li.className =
      "p-3 rounded-lg border flex justify-between items-center gap-3 " +
      (todo.is_done
        ? "bg-green-50 border-green-300 text-green-800"
        : "bg-yellow-50 border-yellow-300 text-yellow-800");

    li.innerHTML = `
      <span class="flex-1">${todo.task}</span>
      <div class="flex gap-2">
        <button onclick="toggleTodo(${todo.id}, ${todo.is_done})"
          class="px-3 py-1 rounded-lg text-sm ${
            todo.is_done
              ? "bg-gray-500 text-white hover:bg-gray-600"
              : "bg-blue-600 text-white hover:bg-blue-700"
          }">
          ${todo.is_done ? "Undo" : "Done"}
        </button>
        <button onclick="deleteTodo(${todo.id})"
          class="px-3 py-1 rounded-lg text-sm bg-red-600 text-white hover:bg-red-700">
          Delete
        </button>
      </div>
    `;
    list.appendChild(li);
  });
}

async function toggleTodo(id, is_done) {
  await supabase.from("todos").update({ is_done: !is_done }).eq("id", id);
  getTodos();
}

async function deleteTodo(id) {
  await supabase.from("todos").delete().eq("id", id);
  getTodos();
}

//
// ===== On Page Load =====
//
supabase.auth.getUser().then(({ data: { user } }) => {
  if (user) {
    showTodos();
    getTodos();
  } else {
    showSignup();
  }
});
