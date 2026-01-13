export interface User {
    id:string;
    username:string;
    email:string;
    password:string;//Hashed password
    name:string;
    createdAt:Date;
    updatedAt:Date;
}