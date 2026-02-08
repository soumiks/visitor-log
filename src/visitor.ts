import { Table, StringColumn, ChoiceColumn, ReferenceColumn, BusinessRule } from '@servicenow/sdk/core';

// 1. Define the Visitor Log Table
export const VisitorTable = Table({
    name: 'x_snc_visitor_log',
    label: 'Visitor Log',
    columns: {
        guest_name: StringColumn({
            label: 'Guest Name',
            maxLength: 100,
            mandatory: true
        }),
        status: ChoiceColumn({
            label: 'Status',
            choices: {
                'draft': 'Draft',
                'checked_in': 'Checked In',
                'checked_out': 'Checked Out'
            },
            defaultValue: 'draft'
        }),
        host: ReferenceColumn({
            label: 'Host',
            targetTable: 'sys_user',
            mandatory: true
        })
    }
});

// 2. Define a Business Rule: Validate Host is Active
export const ValidateHostRule = BusinessRule({
    name: 'Validate Host Active',
    table: VisitorTable,
    when: 'before',
    action: ['insert', 'update'],
    script: `
        (function executeRule(current, previous /*null when async*/) {
            var host = current.host.getRefRecord();
            if (!host.active) {
                gs.addErrorMessage("Cannot visit an inactive host!");
                current.setAbortAction(true);
            }
        })(current, previous);
    `
});
