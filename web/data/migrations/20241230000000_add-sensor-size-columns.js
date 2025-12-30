
exports.up = function (knex) {
    return knex.schema.alterTable('sensor', table => {
        table.integer('colspan').defaultTo(6);   // 3-12 grid columns
        table.integer('rowspan').defaultTo(2);   // 1-3 rows
        table.float('min').nullable();           // min value for gauges
        table.float('max').nullable();           // max value for gauges
    });
};

exports.down = function (knex) {
    return knex.schema.alterTable('sensor', table => {
        table.dropColumn('colspan');
        table.dropColumn('rowspan');
        table.dropColumn('min');
        table.dropColumn('max');
    });
};
