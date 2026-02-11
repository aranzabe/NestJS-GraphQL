## **1️⃣ Crear el módulo con Nest CLI**

```bash
nest g res users
```

Esto genera **resolvers, DTOs, servicios y módulo** básico para `users`.

---

## **2️⃣ Instalar dependencias necesarias**

```bash
yarn add @nestjs/graphql graphql @nestjs/apollo @apollo/server @as-integrations/express5
```

Opcionalmente, si quieres todo en un solo comando:

```bash
yarn add @nestjs/graphql @nestjs/apollo graphql @apollo/server @as-integrations/express5
```

---

## **3️⃣ Configurar AppModule con GraphQL**

**`app.module.ts`**

```ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { UsersModule } from './users/users.module';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    UsersModule,
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      //typePaths: ['./**/*.graphql'], 
      autoSchemaFile: true, // genera el schema automáticamente
      graphiql: true, // habilita GraphiQL para pruebas
    }),
  ],
})


/*
Cuando usas GraphQLModule.forRoot({ autoSchemaFile: true }) con ApolloDriver, NestJS crea automáticamente un endpoint en /graphql.
Puedes cambiarlo con path si quieres otro prefijo:

GraphQLModule.forRoot<ApolloDriverConfig>({
  driver: ApolloDriver,
  autoSchemaFile: true,
  path: 'api', // ahora será http://localhost:3000/api
})

*/


/*
Solo sería necesario users.graphql.ts si quieres definir el schema manualmente. Con autoSchemaFile: true, NestJS genera el schema automáticamente a partir de tus resolvers y DTOs.
GraphQLModule.forRoot({
typePaths: ['./** /*.graphql'], Si quieres usar archivos .graphql para definir el schema
})
*/
```

---

## **4️⃣ Crear la entidad User**

**`users/entities/user.entity.ts`**

```ts
import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class User {

    @Field(() => Int)
    id: number;

     @Field()
    name: string;

    @Field()
    email: string;

    @Field(() => Int)
    age: number;

}

```

---

## **5️⃣ Crear DTOs para crear y actualizar usuarios**

**`users/dto/create-user.input.ts`**

```ts
import { InputType, Field, Int } from '@nestjs/graphql';
import { IsEmail, IsInt, IsString, Min } from "class-validator";

@InputType()
export class CreateUserInput {

    @Field()
    @IsString()
    name: string;

    @Field()
    @IsEmail()
    email: string;

    @Field(() => Int)
    @IsInt()
    @Min(0)
    age: number;
}

```

**`users/dto/update-user.input.ts`**

```ts
import { CreateUserInput } from './create-user.input';
import { IsEmail, IsInt, IsOptional, IsString, Min } from "class-validator";
import { InputType, Field, Int, PartialType } from '@nestjs/graphql';

@InputType()
export class UpdateUserInput extends PartialType(CreateUserInput) {


    @Field({ nullable: true })
    @IsOptional()
    @IsString()
    name?: string;

    @Field({ nullable: true })
    @IsOptional()
    @IsEmail()
    email?: string;

    @Field(() => Int, { nullable: true })
    @IsOptional()
    @IsInt()
    @Min(0)
    age?: number;

}

```

> Nota: `id` **no hace falta** en `UpdateUserInput` si lo pasamos como argumento separado (`@Args('id')`) en el resolver.

---

## **6️⃣ Crear el servicio de usuarios**

**`users/users.service.ts`**

```ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserInput } from './dto/create-user.input';
import { UpdateUserInput } from './dto/update-user.input';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {

  //Simulamos la bd. 
  private users : User[]= [
    {
      id: 1,
      name: 'Marta',
      email: 'marta@example.com',
      age: 30
    },
    {
      id: 2,
      name: 'José',
      email: 'jose@example.com',
      age: 25
    }
  ];

  private generateUniqueId = () => {
    let newId;
    do {
      newId = Math.floor(Math.random() * 1000) + 1;
    } while (this.users.some(user => user.id === newId)); 
    return newId;
  };


  create(createUserInput: CreateUserInput) {
    const user = new User();
      user.id = this.generateUniqueId();
      user.name = createUserInput.name;
      user.email = createUserInput.email;
      user.age = createUserInput.age;
      this.users.push(user);
      return user; 
  }

  findAll() {
    return this.users;
  }

  findOne(id: number) {
     if (this.users.find(user => user.id === id) === undefined) {
      //return {msg: 'User not found'};
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }
    return this.users.find(user => user.id === id);
  }

  update(id: number, updateUserInput: UpdateUserInput) {
    const userIndex = this.users.findIndex(user => user.id === id);

      if (userIndex === -1) {
        throw new NotFoundException(`Usuario con ID ${userIndex} no encontrado`);
      }

      const existingUser = this.users[userIndex];

      //Solo actualizamos las propiedades que vienen en updateUserDto
      //Actualizar solo los campos proporcionados en updateUserDto
      //Operador spread (...): Se mantiene el objeto original y solo se sobrescriben los valores proporcionados en updateUserDto, dejando los demás intactos.
      //Utiliza el operador spread (...) para fusionar el usuario existente con los nuevos datos 
      this.users[userIndex] = {
        ...existingUser,
        ...Object.fromEntries(
          Object.entries(updateUserInput).filter(([_, value]) => value !== undefined)
        ),
      };

      return this.users[userIndex];
  }

  remove(id: number) {
    const userIndex = this.users.findIndex(user => user.id === id);
    
      if (userIndex === -1) {
        //return { msg: 'User not found' };
        throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
      }

      const deletedUser = this.users.splice(userIndex, 1)[0];
      
      return { msg: 'User deleted successfully', deletedUser };
  }
}

```

---

## **7️⃣ Crear el resolver de usuarios**

**`users/users.resolver.ts`**

```ts
import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import { CreateUserInput } from './dto/create-user.input';
import { UpdateUserInput } from './dto/update-user.input';
import { NotFoundException } from '@nestjs/common';

@Resolver(() => User)
export class UsersResolver {
  constructor(private readonly usersService: UsersService) {}

  // Crear usuario
  @Mutation(() => User, { name: 'createUser' })
  create(@Args('createUserInput') createUserInput: CreateUserInput) {
    return this.usersService.create(createUserInput);
  }

  // Listar todos los usuarios
  @Query(() => [User], { name: 'users' })
  findAll() {
    return this.usersService.findAll();
  }

  // Obtener usuario por ID: findOne y remove son nullable: devuelven null si el usuario no existe.
  @Query(() => User, { name: 'user', nullable: true })
  findOne(@Args('id', { type: () => Int }) id: number) {
    const user = this.usersService.findOne(id);
    if (!user) return null; // Nullable
    return user;
  }

  // Actualizar usuario: update lanza NotFoundException si no existe el usuario.
  @Mutation(() => User, { name: 'updateUser' })
  update(
    @Args('id', { type: () => Int }) id: number,
    @Args('updateUserInput') updateUserInput: UpdateUserInput
  ) {
    try {
      return this.usersService.update(id, updateUserInput);
    } catch (err) {
      if (err instanceof NotFoundException) {
        throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
      }
      throw err;
    }
  }

  // Eliminar usuario: remove devuelve directamente el usuario eliminado, no un objeto con msg.
  @Mutation(() => User, { name: 'removeUser', nullable: true })
  remove(@Args('id', { type: () => Int }) id: number) {
    try {
      const user = this.usersService.findOne(id);
      if (!user) throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
      this.usersService.remove(id);
      return user; // Ahora devuelve directamente el User eliminado
    } catch (err) {
      if (err instanceof NotFoundException) {
        return null; // nullable
      }
      throw err;
    }
  }
}


```

---

## **8️⃣ Crear el módulo de usuarios**

**`users/users.module.ts`**

```ts
import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersResolver } from './users.resolver';

@Module({
  providers: [UsersResolver, UsersService],
})
export class UsersModule {}
```

---

## **9️⃣ Esquema GraphQL opcional (auto-generado)**

Si usas `autoSchemaFile: true` en `GraphQLModule`, **NestJS genera el schema automáticamente**:

```graphql
type User {
  id: Int!
  name: String!
  pass: String!
  email: String!
  age: Int!
}

input CreateUserInput {
  name: String!
  email: String!
  pass: String!
  age: Int!
}

input UpdateUserInput {
  name: String
  pass: String
  email: String
  age: Int
}

type Query {
  users: [User]!
  user(id: Int!): User
}

type Mutation {
  createUser(createUserInput: CreateUserInput!): User
  updateUser(id: Int, updateUserInput: UpdateUserInput!): User
  removeUser(id: Int): User
}

```

Si en **app.module.ts** configuramos el `autoSchemaFile: false` y la siguiente configuración, sí se usaría el archivo de definición de esquemas:

```
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    UsersModule,
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      typePaths: ['./**/*.graphql'], 
      //autoSchemaFile: true, // genera el schema automáticamente
      graphiql: true, // habilita GraphiQL para pruebas
    }),
  ],
})
```

---

## **🔟 Cliente HTML + live-server (puerto 5500)**

Ejemplo básico para listar, crear, actualizar, eliminar usuarios usando `fetch`:

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>GraphQL Client - Users</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; }
    input, button { margin: 5px 0; padding: 5px; }
    .user { border: 1px solid #ccc; padding: 5px; margin: 5px 0; }
  </style>
</head>
<body>
    <h1>GraphQL Users Client</h1>

    <h2>Crear usuario</h2>
    <input id="create-name" placeholder="Nombre">
    <input id="create-email" placeholder="Email">
    <input id="create-age" type="number" placeholder="Edad">
    <button onclick="createUser()">Crear</button>

    <h2>Actualizar usuario</h2>
    <input id="update-id" type="number" placeholder="ID">
    <input id="update-name" placeholder="Nombre">
    <input id="update-email" placeholder="Email">
    <input id="update-age" type="number" placeholder="Edad">
    <button onclick="updateUser()">Actualizar</button>

    <h2>Eliminar usuario</h2>
    <input id="delete-id" type="number" placeholder="ID">
    <button onclick="deleteUser()">Eliminar</button>

    <h2>Usuarios</h2>
    <button onclick="getUsers()">Cargar usuarios</button>
    <div id="users"></div>

    <h2>Consultar usuario por ID</h2>
    <input id="get-id" type="number" placeholder="ID">
    <button onclick="getUserById()">Buscar</button>
    <div id="user-by-id"></div>

  <script src="./app.js"></script>
</body>
</html>
```

Siendo ***app.js***:

```javascript
const GRAPHQL_URL = "http://localhost:9090/graphql"; // Cambia si tu servidor está en otro puerto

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
  const data = await graphqlQuery(mutation, { input: { name, email, age } });
  alert(`Usuario creado: ${JSON.stringify(data.createUser)}`);
  getUsers();
}

async function updateUser() {
  const id = parseInt(document.getElementById("update-id").value);
  const name = document.getElementById("update-name").value;
  const email = document.getElementById("update-email").value;
  const ageVal = document.getElementById("update-age").value;
  const age = ageVal ? parseInt(ageVal) : undefined;

  const mutation = `
    mutation($id: Int!, $input: UpdateUserInput!) {
      updateUser(id: $id, updateUserInput: $input) {
        id
        name
        email
        age
      }
    }
  `;
  const variables = { id, input: { name, email, age } };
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

// Carga inicial
getUsers();

```
---

## **1️⃣1️⃣ GraphQL Sandbox**

* Abre en el navegador: `http://localhost:9090/graphql`
* Puedes probar queries y mutations con variables, por ejemplo:

```graphql
# Obtener usuario por ID
query($id: Int!) {
  user(id: $id) {
    id
    name
    email
    age
  }
}

# Variables:
{
  "id": 1
}
```

![alt text](image.png)

Aunque este entorno está obsoleto y desde el 14/04/2025 se usa este otro entorno:
![alt text](image-1.png)

Para activarlo ponemos la variable ***graphiql*** a ***true***
```typescript
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    UsersModule,
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true, // genera el schema automáticamente
      graphiql: true, // habilita GraphiQL para pruebas
    }),
  ],
})
export class AppModule {}
```

---

Con esto tienes:

* **Backend completo** con NestJS + GraphQL (`users` module)
* **Cliente HTML** para pruebas en `live-server`
* **Sandbox GraphQL** para probar consultas y mutations
* Manejo de errores y nullable en resolver
* Dependencias correctas y schema auto-generado

