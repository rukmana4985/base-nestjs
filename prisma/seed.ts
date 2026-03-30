import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // --- 1. SEED PERMISSIONS ---
  const permissions = [
    // Product Permissions
    { name: 'Create Product', slug: 'product.create' },
    { name: 'View Product', slug: 'product.view' },
    { name: 'Update Product', slug: 'product.update' },
    { name: 'Delete Product', slug: 'product.delete' },
    // Category Permissions (TAMBAHAN BARU)
    { name: 'Create Category', slug: 'category.create' },
    { name: 'View Category', slug: 'category.view' },
    { name: 'Update Category', slug: 'category.update' },
    { name: 'Delete Category', slug: 'category.delete' },
    // User Permissions
    { name: 'Manage Users', slug: 'user.manage' },
  ];

  console.log('🌱 Seeding permissions...');
  for (const p of permissions) {
    await prisma.permission.upsert({
      where: { slug: p.slug },
      update: {},
      create: p,
    });
  }

  // --- 2. SEED ROLES ---
  console.log('🌱 Seeding roles...');
  const roles = [
    { name: 'Super Admin', slug: 'superadmin' },
    { name: 'Admin', slug: 'admin' },
    { name: 'User', slug: 'user' },
  ];

  const roleMap: Record<string, any> = {};
  for (const r of roles) {
    roleMap[r.slug] = await prisma.role.upsert({
      where: { slug: r.slug },
      update: {},
      create: r,
    });
  }

  // --- 3. ASSIGN PERMISSIONS TO ROLES ---
  console.log('🌱 Mapping permissions to roles...');
  const allPermissions = await prisma.permission.findMany();

  // Super Admin: Dapat SEMUA permission
  for (const p of allPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: roleMap['superadmin'].id,
          permissionId: p.id,
        },
      },
      update: {},
      create: { roleId: roleMap['superadmin'].id, permissionId: p.id },
    });
  }

  // Admin: Contoh hanya dapat View & Create (Product & Category)
  const adminAllowedSlugs = [
    'product.view',
    'product.create',
    'product.update',
    'category.view',
    'category.create',
    'category.update',
  ];
  const adminPerms = allPermissions.filter((p) =>
    adminAllowedSlugs.includes(p.slug),
  );
  for (const p of adminPerms) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: roleMap['admin'].id,
          permissionId: p.id,
        },
      },
      update: {},
      create: { roleId: roleMap['admin'].id, permissionId: p.id },
    });
  }

  // --- 4. SEED CATEGORIES (TAMBAHAN BARU) ---
  console.log('🌱 Seeding categories...');
  const categories = [
    { name: 'Electronics', slug: 'electronics' },
    { name: 'Fashion', slug: 'fashion' },
    { name: 'Home & Living', slug: 'home-living' },
  ];

  for (const c of categories) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: c,
    });
  }

  // --- 5. CREATE INITIAL USERS ---
  console.log('🌱 Seeding initial users...');
  const hashedPassword = await bcrypt.hash('password123', 10);

  // SuperAdmin
  await prisma.user.upsert({
    where: { email: 'superadmin@mail.com' },
    update: {},
    create: {
      email: 'superadmin@mail.com',
      name: 'Super Admin',
      password: hashedPassword,
      roleId: roleMap['superadmin'].id,
      provider: 'local',
      emailVerifiedAt: new Date(),
    },
  });

  // Admin (Untuk ngetes Restricted Access)
  await prisma.user.upsert({
    where: { email: 'admin@mail.com' },
    update: {},
    create: {
      email: 'admin@mail.com',
      name: 'Admin Toko',
      password: hashedPassword,
      roleId: roleMap['admin'].id,
      provider: 'local',
      emailVerifiedAt: new Date(),
    },
  });

  console.log('✅ Seeding completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
