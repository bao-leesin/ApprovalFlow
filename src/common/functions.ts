/**
 * Retrieves the value from a JSON object by traversing the path from a specified field
 * to its parent fields as defined in the field definitions.
 * 
 * @param {object} jsonData - The JSON object containing the data to retrieve.
 * @param {Array} fieldDefinitions - An array of field definitions, each containing an IDTruong
 *                                   and optional parentId in QuyLuat.
 * @param {string} IDTruong - The ID of the field from which to start traversing up to its parents.
 * 
 * @returns {any} - The value found at the resolved path in jsonData, or null if not found.
 */
function getNestedValueFromParent(jsonData, fieldDefinitions, IDTruong) {
    let fieldPath = [];
    let currentField = fieldDefinitions.find(f => f.IDTruong === IDTruong);  
    // Duyệt ngược lại từ trường hiện tại đến cấp cha (nếu có)
    while (currentField) {
      fieldPath.unshift(currentField.IDTruong); // Thêm trường vào đầu mảng path
      const parentId = currentField.QuyLuat?.parentId;
      if (!parentId) break; // Dừng nếu không còn parentId
      currentField = fieldDefinitions.find(f => f.IDTruong === parentId);
    }
    // Truy xuất giá trị theo path
    return getNestedValue(jsonData, fieldPath);
  }
  
/**
 * Truy xuất giá trị trong đối tượng jsonData theo đường dẫn fieldPath.
 * Nếu không tìm thấy giá trị, trả về null.
 * @param {object} jsonData đối tượng chứa giá trị
 * @param {string[]} fieldPath mảng tên trường để truy xuất giá trị
 * @returns {any} giá trị nếu tìm thấy, null nếu không
 */
  function getNestedValue(jsonData, fieldPath) {
    let value = jsonData;
    for (let key of fieldPath) {
      if (value && value.hasOwnProperty(key)) {
        value = value[key];
      } else {
        return null;  // Không tìm thấy giá trị
      }
    }
    return value;
  }
  
/**
 * Validate a single field with a given quyLuat (validation rule).
 * Returns a string error message if the field is invalid, or null if the field is valid.
 * @param value the value of the field to be validated.
 * @param quyLuat the validation rule of the field.
 */
  function validateField(value, quyLuat) {
    if (quyLuat.notNull && (value === null || value === undefined)) {
      return "Trường này không được để trống.";
    }
    if (quyLuat.greaterThanOrEqual !== undefined && value < quyLuat.greaterThanOrEqual) {
      return `Giá trị trường phải lớn hơn hoặc bằng ${quyLuat.greaterThanOrEqual}.`;
    }
    if (quyLuat.maxLength !== undefined && typeof value === 'string' && value.length > quyLuat.maxLength) {
      return `Giá trị trường không được vượt quá ${quyLuat.maxLength} ký tự.`;
    }
    if (quyLuat.option !== undefined && !quyLuat.option.includes(value)) {
      return `Giá trị trường phải lớn hơn hoặc bằng ${quyLuat.greaterThanOrEqual}.`;
    }
    if (quyLuat.range !== undefined && (value < quyLuat.range.min || value > quyLuat.range.max)) {
      return `Giá trị trường phải lớn hơn hoặc bằng ${quyLuat.greaterThanOrEqual}.`;    
    }
    return null;  // Nếu không có lỗi
  }
  
/**
 * Validate a JSON data with a given field definitions.
 * @param jsonData JSON data to be validated.
 * @param fieldDefinitions an array of field definitions, each containing IDTruong, QuyLuat, Cap properties.
 * @returns an array of error strings if the data is invalid, or true if the data is valid.
 */
  function validateData(jsonData, fieldDefinitions): String[] | boolean {
    const validationErrors = [];  
    fieldDefinitions.forEach(field => {
      const { IDTruong, QuyLuat, Cap } = field;
      let value = null;  
      // Nếu Cap = 1, lấy trực tiếp từ jsonData
      if (Cap === 1) {
        value = jsonData[IDTruong];
      }  
      // Nếu Cap >= 2, cần tìm theo chuỗi parentId
      if (Cap >= 2) {
        value = getNestedValueFromParent(jsonData, fieldDefinitions, IDTruong);
      }  
      // Validate quy luật của trường
      const error = validateField(value, QuyLuat);
      if (error) {
        validationErrors.push(`${field.TenTruong}: ${error}`);
      }
      //Validate riêng trường hợp total
      if (QuyLuat.total){
        let tong = 0;
          for(let truong of QuyLuat.total){
            const nestedValue = getNestedValueFromParent(jsonData, fieldDefinitions, truong);
            if (!isNaN(nestedValue)) {
                tong += Number(nestedValue);
            }
          }
        if (Number(value) !== tong) {
            validationErrors.push(`${field.TenTruong}: Tổng không khớp, giá trị tính được là ${tong}`);
        }  
      }
    });
    return validationErrors.length > 0 ? validationErrors : true;
  }

  module.exports = { validateData };