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
        username: 'admin',
        email: 'admin@example.com',
        password: hashedPassword,
        name: 'Admin User',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '2',
        username: 'testuser',
        email: 'test@example.com',
        password: hashedPassword,
        name: 'Test User',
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
    //eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint-no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  async createUser(
    username: string,
    email: string,
    password: string,
    name: string,
  ): Promise<User> {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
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

  getAllUsers():User[]{
    return this.users.map((user)=>{
      // Don't return password
      const{password, ...userWithoutPassword}=user;
      return userWithoutPassword as User;
    });
  }
}
