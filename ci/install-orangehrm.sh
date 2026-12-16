#!/usr/bin/env bash
# Installs OrangeHRM without the browser wizard, using its command-line installer.
# Needs: the containers from docker-compose.yml running, and these environment variables:
# ORANGEHRM_ADMIN_USER, ORANGEHRM_ADMIN_PASSWORD, ORANGEHRM_FIRST_NAME, ORANGEHRM_LAST_NAME.
set -euo pipefail # stop at the first failing command; a missing variable counts as a failure

# 1. Write the installer's answers into a file. Everything up to the line "EOF" goes into it,
#    and each ${NAME} is replaced with that environment variable's value.
cat > /tmp/orangehrm-install.yaml <<EOF
database:
  hostName: orangehrm-db
  hostPort: 3306
  databaseName: orangehrm
  privilegedDatabaseUser: orangehrm
  privilegedDatabasePassword: orangehrmpass
  useSameDbUserForOrangeHRM: y
  orangehrmDatabaseUser: ~
  orangehrmDatabasePassword: ~
  isExistingDatabase: y
  enableDataEncryption: n
organization:
  name: CI
  country: US
admin:
  adminUserName: '${ORANGEHRM_ADMIN_USER}'
  adminPassword: '${ORANGEHRM_ADMIN_PASSWORD}'
  adminEmployeeFirstName: '${ORANGEHRM_FIRST_NAME}'
  adminEmployeeLastName: '${ORANGEHRM_LAST_NAME}'
  workEmail: admin@example.com
  contactNumber: ~
  registrationConsent: false
license:
  agree: y
EOF

# 2. Copy the answers into the container, to the exact place the installer reads them from.
docker cp /tmp/orangehrm-install.yaml orangehrm:/var/www/html/installer/cli_install_config.yaml

# 3. Run the installer inside the container. About 45 seconds; the last line it prints is "Done".
docker exec orangehrm php installer/cli_install.php
