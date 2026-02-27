import { Injectable } from '@nestjs/common';
import * as fs from 'fs-extra';
import { v4 as uuid } from 'uuid';

@Injectable()
export class DocumentStore {
  private filePath = './documents.json';

  async load() {
    if (!(await fs.pathExists(this.filePath))) {
      await fs.writeJson(this.filePath, []);
    }
    return fs.readJson(this.filePath);
  }

  async save(doc: any) {
    const docs = await this.load();
    docs.push({ id: uuid(), ...doc });
    await fs.writeJson(this.filePath, docs);
  }
}