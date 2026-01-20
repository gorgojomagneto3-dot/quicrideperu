// Declaración de tipos para node-appwrite
// El módulo está instalado correctamente pero el IDE con moduleResolution: bundler
// no lo resuelve. Esta declaración silencia el error del IDE.
declare module 'node-appwrite' {
  export class Client {
    setEndpoint(endpoint: string): this;
    setProject(project: string): this;
    setKey(key: string): this;
  }

  export class Account {
    constructor(client: Client);
    create(userId: string, email: string, password: string, name?: string): Promise<any>;
    createEmailPasswordSession(email: string, password: string): Promise<any>;
    get(): Promise<any>;
    deleteSession(sessionId: string): Promise<any>;
  }

  export class Databases {
    constructor(client: Client);
    createDocument(
      databaseId: string,
      collectionId: string,
      documentId: string,
      data: object,
      permissions?: string[]
    ): Promise<any>;
    getDocument(
      databaseId: string,
      collectionId: string,
      documentId: string
    ): Promise<any>;
    updateDocument(
      databaseId: string,
      collectionId: string,
      documentId: string,
      data: object
    ): Promise<any>;
    deleteDocument(
      databaseId: string,
      collectionId: string,
      documentId: string
    ): Promise<any>;
    listDocuments(
      databaseId: string,
      collectionId: string,
      queries?: string[]
    ): Promise<{ documents: any[]; total: number }>;
  }

  export class ID {
    static unique(): string;
  }

  export class Query {
    static equal(attribute: string, value: any): string;
    static notEqual(attribute: string, value: any): string;
    static lessThan(attribute: string, value: any): string;
    static lessThanEqual(attribute: string, value: any): string;
    static greaterThan(attribute: string, value: any): string;
    static greaterThanEqual(attribute: string, value: any): string;
    static search(attribute: string, value: string): string;
    static orderAsc(attribute: string): string;
    static orderDesc(attribute: string): string;
    static limit(limit: number): string;
    static offset(offset: number): string;
  }

  export class Permission {
    static read(role: string): string;
    static write(role: string): string;
    static create(role: string): string;
    static update(role: string): string;
    static delete(role: string): string;
  }

  export class Role {
    static any(): string;
    static users(): string;
    static user(userId: string): string;
    static guests(): string;
  }
}
