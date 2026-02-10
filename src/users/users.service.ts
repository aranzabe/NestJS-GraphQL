import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { CreateUserInput } from './dto/create-user.input';
import { UpdateUserInput } from './dto/update-user.input';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {

  private readonly logger = new Logger('UsersService'); // Contexto específico
  
  //Simulamos la bd. 
  private users : User[]= [
    {
      id: 1,
      name: 'Marta',
      email: 'marta@example.com',
      pass: '1234',
      age: 30
    },
    {
      id: 2,
      name: 'José',
      email: 'jose@example.com',
      pass: '1234',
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
      user.pass = createUserInput.pass;
      user.age = createUserInput.age;
      this.users.push(user);
      this.logger.log(`Usuario creado: ${JSON.stringify(user)}`);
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
        this.logger.warn(`Intento de actualizar usuario con ID ${id} que no existe`);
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

      this.logger.log(`Usuario actualizado: ${JSON.stringify(this.users[userIndex])}`);
      return this.users[userIndex];
  }

  remove(id: number) {
    const userIndex = this.users.findIndex(user => user.id === id);
    
    if (userIndex === -1) {
      //return { msg: 'User not found' };
      this.logger.warn(`Intento de eliminar usuario con ID ${id} que no existe`);
      return null;
    }

    const deletedUser = this.users.splice(userIndex, 1)[0];
    this.logger.log(`Usuario eliminado: ${JSON.stringify(deletedUser)}`);
    return  deletedUser; // Devolvemos el usuario eliminado directamente
  }
}
