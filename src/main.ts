import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Cấu hình Swagger
  const config = new DocumentBuilder()
    .setTitle('API Báo cáo động')
    .setDescription('Mô tả các API sử dụng cho báo cáo động')
    .setVersion('1.0')
    .addTag('api') 
    .addBearerAuth()
    .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api', app, document); // Swagger sẽ có tại route /api   
  await app.listen(3400);
}
bootstrap();
