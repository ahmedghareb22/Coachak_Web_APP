"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerTemplate = registerTemplate;
exports.getTemplate = getTemplate;
exports.getAllTemplates = getAllTemplates;
const templateRegistry = new Map();
function registerTemplate(template) {
    templateRegistry.set(template.requestType, template);
}
function getTemplate(requestType) {
    return templateRegistry.get(requestType);
}
function getAllTemplates() {
    return templateRegistry;
}
//# sourceMappingURL=registry.js.map