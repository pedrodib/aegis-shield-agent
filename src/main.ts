#!/usr/bin/env node
import { CommandFactory } from 'nest-commander';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  await CommandFactory.run(AppModule, {
    logger: false,
    errorHandler: (err) => {
      process.stderr.write(`\x1b[31mError: ${err.message}\x1b[0m\n`);
      process.exit(1);
    },
  });
}

bootstrap();
