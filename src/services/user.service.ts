import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { decodeEnv } from '../utils/decodeEnv.utils';
import { User } from 'src/interface/user.interface';

@Injectable()
export class UserService {
  private readonly users: User[] = [];

  constructor() {
    const envUsers = decodeEnv(process.env.DEFAULT_USERS);
    if (envUsers) {
      try {
        const parsedUsers = JSON.parse(envUsers) as any[];
        if (Array.isArray(parsedUsers)) {
          this.users = parsedUsers.map((u) => ({
            id: u.id,
            username: u.username,
            email: u.email,
            password: bcrypt.hashSync(u.password, 10),
            name: u.name,
            createdAt: new Date(),
            updatedAt: new Date(),
          }));
        } else {
          this.users = [];
        }
      } catch (error) {
        console.error('Failed to parse DEFAULT_USERS from environment', error);
        this.users = [];
      }
    } else {
      this.users = [];
    }
  }

  findByUsername(username: string): User | undefined {
    return this.users.find((user) => user.username === username);
  }

  findByEmail(email: string): User | undefined {
    return this.users.find((user) => user.email === email);
  }

  findById(id: string): User | undefined {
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

  getAllUsers(): User[] {
    return this.users.map((user) => {
      // Don't return password
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword as User;
    });
  }
}
