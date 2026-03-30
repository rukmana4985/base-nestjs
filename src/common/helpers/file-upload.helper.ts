import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import sharp from 'sharp';
import * as QRCode from 'qrcode';
import slugify from 'slugify';

@Injectable()
export class FileUploadHelper {
  // Path fisik di server untuk penyimpanan lokal
  private readonly rootPath = './public/uploads';

  async fileUpload(
    file: Express.Multer.File,
    folder: string,
    type = 'default',
  ): Promise<string> {
    if (!file || !file.buffer) return '';

    const extension = path.extname(file.originalname).toLowerCase();
    const originalName = path.parse(file.originalname).name;
    const fileSizeInMB = file.size / (1024 * 1024);

    // 1. Identifikasi Kategori
    const isImage = ['.jpg', '.jpeg', '.png', '.webp'].includes(extension);
    const isDocument = [
      '.pdf',
      '.doc',
      '.docx',
      '.xls',
      '.xlsx',
      '.csv',
    ].includes(extension);
    const isVideo = ['.mp4', '.mov', '.avi', '.mkv'].includes(extension);

    // 2. Validasi Ukuran
    if (isImage && fileSizeInMB > 2)
      throw new BadRequestException('Max image size is 2MB');
    if (isVideo && fileSizeInMB > 50)
      throw new BadRequestException('Max video size is 50MB');
    if (!isImage && !isDocument && !isVideo)
      throw new BadRequestException('Unsupported file type!');

    try {
      const driver = process.env.STORAGE_DRIVER || 'local';
      let targetSubPath = '';
      let fileBuffer: Buffer;
      let finalExtension = extension;

      // 3. LOGIC PROSES GAMBAR (Sharp)
      if (isImage) {
        let width: number;
        let height: number | null = null;

        if (type === 'banner') {
          targetSubPath = `images/banners/${folder}`;
          width = 1920;
          height = 820;
        } else if (type === 'promo') {
          targetSubPath = `images/promos/${folder}`;
          width = 800;
          height = 600;
        } else if (type === 'logo') {
          targetSubPath = `images/logos/${folder}`;
          width = 400;
          height = 400;
        } else if (type === 'icon') {
          targetSubPath = `images/icons/${folder}`;
          width = 128;
          height = 128;
        } else {
          targetSubPath = `images/${folder}`;
          width = 1080;
        }

        // Paksa semua image jadi WebP untuk optimasi
        fileBuffer = await sharp(file.buffer)
          .rotate()
          .resize(width, height, { fit: 'cover', withoutEnlargement: true })
          .webp({ quality: 80 })
          .toBuffer();

        finalExtension = '.webp';
      } else {
        // 4. LOGIC VIDEO & DOKUMEN
        const category = isVideo ? 'videos' : 'documents';
        targetSubPath = `${category}/${folder}`;
        fileBuffer = file.buffer;
      }

      const newFilename = `${slugify(originalName, { lower: true })}-${Date.now()}${finalExtension}`;
      const relativePath = `${targetSubPath}/${newFilename}`;

      // 5. EKSEKUSI SIMPAN (Bisa Local / Cloud)
      if (driver === 'cloud') {
        // NANTI DI SINI: logic upload ke Cloud Provider (S3/GCP/Cloudinary)
        // return await this.uploadToCloud(fileBuffer, relativePath);
        throw new InternalServerErrorException(
          'Cloud storage driver not implemented yet',
        );
      }

      // Default: Simpan Lokal
      const fullDir = path.join(this.rootPath, targetSubPath);
      if (!fs.existsSync(fullDir)) fs.mkdirSync(fullDir, { recursive: true });
      fs.writeFileSync(path.join(fullDir, newFilename), fileBuffer);

      return relativePath; // Selalu kembalikan path relatif (tanpa base URL)
    } catch (error) {
      console.error('File Upload Error:', error);
      if (error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException('Failed to process file upload');
    }
  }

  /**
   * FILE DELETE LOGIC (Mendukung Multi-Driver)
   */
  async fileDelete(filePath: string): Promise<boolean> {
    if (!filePath) return false;

    const driver = process.env.STORAGE_DRIVER || 'local';

    if (driver === 'cloud') {
      // NANTI DI SINI: logic delete di Cloud Provider
      return true;
    }

    try {
      const fullPath = path.join(this.rootPath, filePath);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
        return true;
      }
    } catch (e) {
      console.error('Delete error:', e.message);
    }
    return false;
  }

  /**
   * CURRENCY FORMATTER (Helper Utility)
   */
  currency(value: number): string {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value);
  }

  /**
   * QR CODE GENERATOR
   */
  async generateQrCode(
    identifier: string,
    folder = 'qrcodes',
  ): Promise<string> {
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.png`;
    const targetPath = `images/${folder}`;
    const fullDir = path.join(this.rootPath, targetPath);

    if (!fs.existsSync(fullDir)) fs.mkdirSync(fullDir, { recursive: true });

    const filePath = path.join(fullDir, fileName);
    await QRCode.toFile(filePath, identifier, {
      width: 400,
      margin: 2,
      color: { dark: '#000000', light: '#ffffff' },
    });

    return `${targetPath}/${fileName}`;
  }
}
