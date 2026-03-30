module.exports = function (plop) {
  plop.setGenerator('crud', {
    description: 'Generate NestJS CRUD with Resource folder & Spec file',
    prompts: [
      {
        type: 'input',
        name: 'name',
        message: 'Module name with singular word (e.g. category, product):',
      },
    ],
    actions: [
      // 1. Create Module File
      {
        type: 'add',
        path: 'src/{{kebabCase name}}s/{{kebabCase name}}s.module.ts',
        templateFile: 'stubs/module.hbs',
      },
      // 2. Create Controller File
      {
        type: 'add',
        path: 'src/{{kebabCase name}}s/{{kebabCase name}}s.controller.ts',
        templateFile: 'stubs/controller.hbs',
      },
      // 3. Create Spec/Test File (PERBAIKAN DI SINI)
      {
        type: 'add',
        path: 'src/{{kebabCase name}}s/{{kebabCase name}}s.controller.spec.ts',
        templateFile: 'stubs/controller-spec.hbs',
      },
      // 4. Create Service File
      {
        type: 'add',
        path: 'src/{{kebabCase name}}s/{{kebabCase name}}s.service.ts',
        templateFile: 'stubs/service.hbs',
      },
      // 5. Create Resource File
      {
        type: 'add',
        path: 'src/{{kebabCase name}}s/resources/{{kebabCase name}}.resource.ts',
        templateFile: 'stubs/resource.hbs',
      },
      // 6. Create DTO Files
      {
        type: 'add',
        path: 'src/{{kebabCase name}}s/dto/create-{{kebabCase name}}.dto.ts',
        template:
          "import { IsString, IsNotEmpty } from 'class-validator';\nimport { ApiProperty } from '@nestjs/swagger';\n\nexport class Create{{pascalCase name}}Dto {\n  @ApiProperty()\n  @IsString()\n  @IsNotEmpty()\n  name: string;\n}",
      },
      {
        type: 'add',
        path: 'src/{{kebabCase name}}s/dto/update-{{kebabCase name}}.dto.ts',
        template:
          "import { PartialType } from '@nestjs/swagger';\nimport { Create{{pascalCase name}}Dto } from './create-{{kebabCase name}}.dto';\n\nexport class Update{{pascalCase name}}Dto extends PartialType(Create{{pascalCase name}}Dto) {}",
      },

      // 7. Auto Register to app.module.ts
      {
        type: 'modify',
        path: 'src/app.module.ts',
        pattern: /imports: \[/g,
        template: 'imports: [\n    {{pascalCase name}}sModule,',
      },
      {
        type: 'modify',
        path: 'src/app.module.ts',
        pattern: /import { Module } from '@nestjs\/common';/g,
        template:
          "import { Module } from '@nestjs/common';\nimport { {{pascalCase name}}sModule } from './{{kebabCase name}}s/{{kebabCase name}}s.module';",
      },
    ],
  });
};
