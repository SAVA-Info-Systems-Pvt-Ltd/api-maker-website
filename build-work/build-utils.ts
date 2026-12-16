import * as fs from 'fs';
import * as path from 'path';

function listFilesRecursively(dir: string, fileList: string[] = []) {
    const files = fs.readdirSync(dir, { withFileTypes: true }); // Read directory entries with type information

    for (const dirent of files) {
        const fullPath: string = path.join(dir, dirent.name);

        if (dirent.isDirectory()) {
            // If it's a directory, recursively call the function
            fileList = listFilesRecursively(fullPath, fileList);
        } else {
            // If it's a file, add its full path to the list
            fileList.push(fullPath);
        }
    }
    return fileList;
}

/**
 * Replaces the last occurrence of a pattern in a string.
 *
 * @param {string} str - The input string.
 * @param {string|RegExp} pattern - The pattern to replace (string or RegExp).
 * @param {string} replacement - The replacement string.
 * @returns {string} - The string with the last occurrence replaced.
 */
function replaceLast(str: string, pattern, replacement) {
    if (typeof str !== 'string') {
        return str;
    }

    if (typeof pattern === 'string') {
        const lastIndex = str.lastIndexOf(pattern);
        if (lastIndex === -1) {
            return str; // Pattern not found
        }
        return str.substring(0, lastIndex) + replacement + str.substring(lastIndex + pattern.length);
    } else if (pattern instanceof RegExp) {
        const matches = str.match(new RegExp(pattern.source, 'g')); // Get all matches
        if (!matches || matches.length === 0) {
            return str; // Pattern not found
        }

        const lastMatch = matches[matches.length - 1];
        const lastIndex = str.lastIndexOf(lastMatch); // Find the index of the last match

        if (lastIndex === -1) {
            return str; // Should not happen if matches exist
        }

        return str.substring(0, lastIndex) + replacement + str.substring(lastIndex + lastMatch.length);
    } else {
        return str; // Invalid pattern type
    }
}

module.exports = {
    listFilesRecursively,
    replaceLast,
};
