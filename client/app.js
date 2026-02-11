const GRAPHQL_URL = "http://localhost:9090/graphql";

async function graphqlQuery(query, variables = {}) {
  const res = await fetch(GRAPHQL_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables })
  });
  const json = await res.json();
  if (json.errors) {
    alert(JSON.stringify(json.errors, null, 2));
    return null;
  }
  return json.data;
}

async function getUsers() {
  const query = `
    query {
      users {
        id
        name
        email
        age
      }
    }
  `;
  const data = await graphqlQuery(query);
  const usersDiv = document.getElementById("users");
  usersDiv.innerHTML = "";
  data.users.forEach(u => {
    const div = document.createElement("div");
    div.className = "user";
    div.textContent = `ID: ${u.id} | ${u.name} | ${u.email} | ${u.age}`;
    usersDiv.appendChild(div);
  });
}

async function getUserById() {
  const id = parseInt(document.getElementById("get-id").value);
  const query = `
    query($id: Int!) {
      user(id: $id) {
        id
        name
        email
        age
      }
    }
  `;
  const data = await graphqlQuery(query, { id });
  const div = document.getElementById("user-by-id");
  if (data && data.user) {
    div.textContent = `ID: ${data.user.id} | ${data.user.name} | ${data.user.email} | ${data.user.age}`;
  } else {
    div.textContent = `Usuario con ID ${id} no encontrado`;
  }
}

async function createUser() {
  const name = document.getElementById("create-name").value;
  const email = document.getElementById("create-email").value;
  const pass = document.getElementById("create-pass").value;
  const age = parseInt(document.getElementById("create-age").value);

  const mutation = `
    mutation($input: CreateUserInput!) {
      createUser(createUserInput: $input) {
        id
        name
        email
        age
      }
    }
  `;

  const data = await graphqlQuery(mutation, {
    input: { name, email, pass, age }
  });

  alert(`Usuario creado: ${JSON.stringify(data.createUser)}`);
  getUsers();
}

async function updateUser() {
  const id = parseInt(document.getElementById("update-id").value);
  const name = document.getElementById("update-name").value || undefined;
  const email = document.getElementById("update-email").value || undefined;
  const pass = document.getElementById("update-pass").value || undefined;
  const ageVal = document.getElementById("update-age").value;
  const age = ageVal ? parseInt(ageVal) : undefined;

  const mutation = `
  mutation($id: Int!, $updateUserInput: UpdateUserInput!) {
    updateUser(id: $id, updateUserInput: $updateUserInput) {
      id
      name
      email
      age
      pass
    }
  }
`;

  const variables = {
    id,
    updateUserInput: { name, email, pass, age }
  };

  const data = await graphqlQuery(mutation, variables);
  alert(`Usuario actualizado: ${JSON.stringify(data.updateUser)}`);
  getUsers();
}

async function deleteUser() {
  const id = parseInt(document.getElementById("delete-id").value);
  const mutation = `
    mutation($id: Int!) {
      removeUser(id: $id) {
        id
        name
      }
    }
  `;
  const data = await graphqlQuery(mutation, { id });
  alert(`Usuario eliminado: ${JSON.stringify(data.removeUser)}`);
  getUsers();
}

getUsers();
