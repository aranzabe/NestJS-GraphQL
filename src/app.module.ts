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
      typePaths: ['./**/*.graphql'], 
      //autoSchemaFile: true, // genera el schema automáticamente
      graphiql: true, // habilita GraphiQL para pruebas
    }),
  ],
})
export class AppModule {}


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
