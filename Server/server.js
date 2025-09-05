const express = require("express");
const { ApolloServer } = require("@apollo/server");
const { expressMiddleware } = require("@apollo/server/express4");
const { json } = require("body-parser");
const cors = require("cors");
const axios = require("axios");

async function startServer() {
  const app = express();

  const server = new ApolloServer({
    typeDefs: `
type User {
id: ID!
 name :String!
 username: String!
  email: String! 
}

      type Todo {
        id: ID!
        title: String!
        completed: Boolean
        user: User!
      }

      type Query {
        getTodos: [Todo]
        getAllUsers : [User]
        getUsersById (id: ID!) : User
      }
    `,
    resolvers: {
      Todo: {
        user: async (todo) =>
          (await axios.get(`https://jsonplaceholder.typicode.com/users/${todo.userId}`)).data,
      },
      Query: {
        getTodos: async () =>
          (await axios.get("https://jsonplaceholder.typicode.com/todos")).data,

        getAllUsers: async () =>
          (await axios.get("https://jsonplaceholder.typicode.com/users")).data,

         getUsersById: async (parent, {id}) =>
          (await axios.get(`https://jsonplaceholder.typicode.com/users/${id}`)).data,
      },
    },
  });

  await server.start();

  app.use("/graphql", cors(), json(), expressMiddleware(server));

  app.listen(5000, () =>
    console.log("🚀 Server running at http://localhost:5000/graphql")
  );
}

startServer();
