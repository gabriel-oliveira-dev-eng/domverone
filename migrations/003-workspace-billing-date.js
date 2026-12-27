module.exports = {
  version: 3,
  name: 'workspace next billing date',
  async up(db) {
    const [columns] = await db.query("SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='workspaces' AND COLUMN_NAME='next_billing_date'");
    if (!columns.length) await db.query('ALTER TABLE workspaces ADD COLUMN next_billing_date DATE NULL AFTER plan_id');
  }
};
