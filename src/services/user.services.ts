import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { User } from 'src/entities/user.entity';

@Injectable()
export class UserService {
  // Dummy users – in production, this should come from a database
  private readonly users: User[] = [];

  constructor() {
    const defaultPassword = 'password123';
    const hashedPassword = bcrypt.hashSync(defaultPassword, 10);

    this.users = [
      {
        id: '1',
        username: 'testuser1',
        email: 'test1@example.com',
        password: hashedPassword,
        name: 'Test User 1',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '2',
        username: 'testuser2',
        email: 'test2@example.com',
        password: hashedPassword,
        name: 'Test User 2',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];
  }

  async findByUsername(username: string): Promise<User | undefined> {
    return this.users.find((user) => user.username === username);
  }

  async findByEmail(email: string): Promise<User | undefined> {
    return this.users.find((user) => user.email === email);
  }

  async findById(id: string): Promise<User | undefined> {
    return this.users.find((user) => user.id === id);
  }

  async validatePassword(
    plainPassword: string,
    hashedPassword: string,
  ): Promise<boolean> {
    return bcrypt.compare(plainPassword, hashedPassword);
  }

  async createUser(
    username: string,
    email: string,
    password: string,
    name: string,
  ): Promise<User> {
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser: User = {
      id: String(this.users.length + 1),
      username,
      email,
      password: hashedPassword,
      name,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.users.push(newUser);
    return newUser;
  }

  getAllUsers(): Omit<User, 'password'>[] {
    return this.users.map(({ password, ...userWithoutPassword }) => {
      return userWithoutPassword;
    });
  }
}
