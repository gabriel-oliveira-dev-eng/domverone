module.exports = {
  version: 1,
  name: 'plan catalog description and member limit',
  async up(db) {
    const [columns] = await db.query("SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='plans'");
    const names = new Set(columns.map(row => row.COLUMN_NAME));
    if (!names.has('description')) await db.query("ALTER TABLE plans ADD COLUMN description VARCHAR(500) NOT NULL DEFAULT '' AFTER name");
    if (!names.has('max_members')) await db.query('ALTER TABLE plans ADD COLUMN max_members SMALLINT UNSIGNED NOT NULL DEFAULT 2 AFTER price');
  }
};
