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

