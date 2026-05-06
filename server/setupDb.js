const db = require('./db');

async function setupDatabase() {
  try {
    // 1. Create Users Table
    if (!(await db.schema.hasTable('users'))) {
      await db.schema.createTable('users', (table) => {
        table.increments('id').primary();
        table.string('email').unique().notNullable();
        table.string('password').notNullable();
      });
      console.log('✅ Users table created!');
    }

    // 2. Create Templates Table 
    if (!(await db.schema.hasTable('templates'))) {
      await db.schema.createTable('templates', (table) => {
        table.increments('id').primary();
        table.string('name').notNullable();
        table.text('description').notNullable();
        table.string('thumbnail_url').notNullable();
        table.string('category').notNullable();
      });
      console.log('✅ Templates table created!');

      // 5 Sample Templates-ai Seed panrom 
      await db('templates').insert([
        { name: 'SaaS Pro', description: 'Modern dashboard for SaaS apps', thumbnail_url: 'https://via.placeholder.com/300x200?text=SaaS+Pro', category: 'Dashboard' },
        { name: 'E-commerce Plus', description: 'Complete online store template', thumbnail_url: 'https://via.placeholder.com/300x200?text=E-commerce+Plus', category: 'E-commerce' },
        { name: 'Portfolio Minimal', description: 'Clean portfolio for developers', thumbnail_url: 'https://via.placeholder.com/300x200?text=Portfolio+Minimal', category: 'Portfolio' },
        { name: 'Blog Master', description: 'SEO optimized blog template', thumbnail_url: 'https://via.placeholder.com/300x200?text=Blog+Master', category: 'Blog' },
        { name: 'Agency Landing', description: 'High converting landing page', thumbnail_url: 'https://via.placeholder.com/300x200?text=Agency+Landing', category: 'Landing Page' }
      ]);
      console.log('✅ 5 Sample templates seeded! ');
    }

    // 3. Create Favorites Table
    if (!(await db.schema.hasTable('favorites'))) {
      await db.schema.createTable('favorites', (table) => {
        table.increments('id').primary();
        table.integer('user_id').references('id').inTable('users').onDelete('CASCADE');
        table.integer('template_id').references('id').inTable('templates').onDelete('CASCADE');
      });
      console.log('✅ Favorites table created!');
    }

    console.log('🎉 Database setup completely finished!');
    process.exit();
  } catch (error) {
    console.error('❌ Error setting up database:', error);
    process.exit(1);
  }
}

setupDatabase();