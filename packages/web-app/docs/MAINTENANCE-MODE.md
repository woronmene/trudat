# Maintenance Mode Documentation

## Overview
The Maintenance Mode system allows SystemAdmins to temporarily disable user access to the platform while performing backend updates. It provides a sleek, customizable maintenance page with full admin control.

## Features

### 🎨 **Sleek Maintenance Page**
- **Modern Design**: Glassmorphism effects with dark gradient background
- **Animated Elements**: Floating orbs, bouncing icon, pulsing dots
- **Responsive**: Works on web and mobile platforms
- **Customizable Content**: All text content is editable by SystemAdmins

### ⚙️ **Admin Controls**
- **Toggle Switch**: Enable/disable maintenance mode instantly
- **Content Editor**: Customize title, message, quote, author, and location
- **Live Preview**: See changes before saving
- **Permission-Based**: Only SystemAdmins can access controls

### 🛡️ **Security Features**
- **Access Control**: Maintenance page only accessible when maintenance mode is active
- **Admin Bypass**: SystemAdmins can always access admin panel
- **Error Handling**: Graceful fallback if maintenance status can't be checked
- **API Protection**: Maintenance APIs remain accessible for admin functions

## How It Works

### **Normal Operations (Maintenance Mode OFF)**
- ✅ All pages work normally
- ❌ Maintenance page redirects to homepage
- ✅ Users can access all platform features

### **Maintenance Mode (Maintenance Mode ON)**
- ❌ All pages redirect to maintenance page
- ✅ Maintenance page displays custom content
- ✅ Admin panel remains accessible for SystemAdmins
- ✅ API endpoints remain functional

## Database Structure

### **SystemSettings Table**
The maintenance mode uses the existing `SystemSettings` table with these keys:

```javascript
// Maintenance mode toggle
{
  key: 'maintenance_mode',
  value: 'true' | 'false',
  description: 'Controls whether the platform is in maintenance mode',
  category: 'system',
  isAdminOnly: true
}

// Maintenance content
{
  key: 'maintenance_title',
  value: 'Custom title text',
  description: 'Maintenance page title'
}

{
  key: 'maintenance_message', 
  value: 'Custom message text',
  description: 'Maintenance page main message'
}

{
  key: 'maintenance_quote',
  value: 'Inspirational quote text',
  description: 'Maintenance page inspirational quote'
}

{
  key: 'maintenance_author',
  value: 'Author name',
  description: 'Quote author name'
}

{
  key: 'maintenance_location',
  value: 'Location/date',
  description: 'Quote location/date'
}
```

## API Endpoints

### **GET /api/admin/maintenance-mode**
- **Purpose**: Check maintenance mode status
- **Access**: Public (for middleware)
- **Response**: `{ isActive: boolean }`

### **POST /api/admin/maintenance-mode**
- **Purpose**: Toggle maintenance mode
- **Access**: SystemAdmin only
- **Body**: `{ isActive: boolean }`
- **Response**: `{ success: boolean, message: string }`

### **GET /api/admin/maintenance-content**
- **Purpose**: Get maintenance page content
- **Access**: Public (for maintenance page)
- **Response**: `{ title, message, quote, author, location }`

### **POST /api/admin/maintenance-content**
- **Purpose**: Update maintenance page content
- **Access**: SystemAdmin only
- **Body**: `{ title, message, quote, author, location }`
- **Response**: `{ success: boolean, message: string }`

## File Structure

### **Web App**
```
packages/web-app/src/
├── app/
│   ├── maintenance/page.tsx          # Maintenance page component
│   └── api/admin/
│       ├── maintenance-mode/route.ts # Toggle maintenance mode
│       └── maintenance-content/route.ts # Edit content
├── components/admin/
│   ├── MaintenanceModeToggle.tsx     # Toggle switch component
│   └── MaintenanceContentEditor.tsx  # Content editor component
└── middleware.ts                     # Access control middleware
```

### **Admin App**
```
packages/admin-app/src/
├── app/admin/maintenance/page.tsx    # Admin maintenance control page
└── components/admin/AdminMenu.tsx    # Updated with maintenance menu
```

### **Mobile App**
```
packages/mobile-app/src/
├── components/MaintenanceScreen.tsx  # Mobile maintenance screen
└── utils/maintenanceMode.ts          # Maintenance mode utilities
```

## Usage Instructions

### **For SystemAdmins**

1. **Access Controls**:
   - Go to Admin Panel → Maintenance Mode
   - Only `SystemAdmin` and `SuperAdmin` roles can access

2. **Enable Maintenance Mode**:
   - Toggle the switch to ON
   - All users will be redirected to maintenance page
   - Admin panel remains accessible

3. **Customize Content**:
   - Edit title, message, quote, author, and location
   - Use line breaks in quote for formatting
   - Preview changes before saving
   - Changes take effect immediately

4. **Disable Maintenance Mode**:
   - Toggle the switch to OFF
   - Platform returns to normal operation
   - Users can access all features again

### **For Developers**

1. **Middleware Logic**:
   - Checks maintenance mode status on every request
   - Redirects users based on maintenance status
   - Blocks access to maintenance page when not in maintenance mode

2. **Error Handling**:
   - If maintenance status can't be checked, maintenance page is blocked
   - Graceful fallback to normal operation
   - Logs errors for debugging

3. **Performance**:
   - Minimal overhead on normal operations
   - Cached maintenance status checks
   - Efficient redirect handling

## Troubleshooting

### **Maintenance Page Not Accessible**
- Check if maintenance mode is enabled
- Verify middleware is working correctly
- Check browser console for errors

### **Content Not Updating**
- Ensure user has SystemAdmin permissions
- Check API endpoint responses
- Verify database updates

### **Admin Panel Not Accessible**
- Admin routes should always work
- Check user role permissions
- Verify authentication status

## Security Considerations

1. **Access Control**: Only SystemAdmins can toggle maintenance mode
2. **Content Validation**: All content is validated before saving
3. **Error Handling**: Graceful fallback prevents system lockout
4. **Audit Trail**: All maintenance actions are logged
5. **Permission Checks**: Multiple layers of permission validation

## Future Enhancements

- **Scheduled Maintenance**: Set maintenance windows in advance
- **Custom Styling**: Allow custom CSS for maintenance page
- **Multi-language Support**: Localized maintenance messages
- **Analytics**: Track maintenance mode usage
- **Notifications**: Alert users before scheduled maintenance
