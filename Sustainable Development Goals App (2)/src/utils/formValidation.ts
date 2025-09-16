// Simple validation schemas without external dependencies
export const loginSchema = {
  validate: (data: any) => {
    const errors: any = {};
    
    if (!data.email) {
      errors.email = { message: 'Email is required' };
    } else if (!/\S+@\S+\.\S+/.test(data.email)) {
      errors.email = { message: 'Please enter a valid email address' };
    }
    
    if (!data.password) {
      errors.password = { message: 'Password is required' };
    } else if (data.password.length < 6) {
      errors.password = { message: 'Password must be at least 6 characters' };
    }
    
    return Object.keys(errors).length > 0 ? errors : {};
  }
};

export const signupSchema = {
  validate: (data: any) => {
    const errors: any = {};
    
    if (!data.name) {
      errors.name = { message: 'Name is required' };
    } else if (data.name.length < 2) {
      errors.name = { message: 'Name must be at least 2 characters' };
    }
    
    if (!data.email) {
      errors.email = { message: 'Email is required' };
    } else if (!/\S+@\S+\.\S+/.test(data.email)) {
      errors.email = { message: 'Please enter a valid email address' };
    }
    
    if (!data.password) {
      errors.password = { message: 'Password is required' };
    } else if (data.password.length < 6) {
      errors.password = { message: 'Password must be at least 6 characters' };
    }
    
    if (!data.confirmPassword) {
      errors.confirmPassword = { message: 'Please confirm your password' };
    } else if (data.password !== data.confirmPassword) {
      errors.confirmPassword = { message: 'Passwords must match' };
    }
    
    return Object.keys(errors).length > 0 ? errors : {};
  }
};

export const actionSchema = {
  validate: (data: any) => {
    const errors: any = {};
    
    if (!data.goal) {
      errors.goal = { message: 'Please select an SDG goal' };
    }
    
    if (!data.action) {
      errors.action = { message: 'Please describe your action' };
    } else if (data.action.length < 10) {
      errors.action = { message: 'Please provide more details about your action (at least 10 characters)' };
    } else if (data.action.length > 500) {
      errors.action = { message: 'Action description must be less than 500 characters' };
    }
    
    if (!data.impact) {
      errors.impact = { message: 'Please rate the impact of your action' };
    } else if (data.impact < 1 || data.impact > 1000) {
      errors.impact = { message: 'Impact must be between 1 and 1000' };
    }
    
    if (!data.type) {
      errors.type = { message: 'Please select an action type' };
    } else if (!['environmental', 'social', 'economic'].includes(data.type)) {
      errors.type = { message: 'Please select a valid action type' };
    }
    
    return Object.keys(errors).length > 0 ? errors : {};
  }
};

// Helper function to format validation errors
export const formatValidationErrors = (errors: any) => {
  const formattedErrors: { [key: string]: string } = {};
  
  Object.keys(errors).forEach(key => {
    if (errors[key]?.message) {
      formattedErrors[key] = errors[key].message;
    }
  });
  
  return formattedErrors;
};

// Helper function to validate individual fields
export const validateField = (schema: any, fieldName: string, value: any) => {
  try {
    const errors = schema.validate({ [fieldName]: value });
    return errors[fieldName]?.message || null;
  } catch (error) {
    return 'Validation error';
  }
};