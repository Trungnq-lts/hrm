## Environment

+ Node version 16 and above
+ yarn new version

## Run docker database for development
```
$ cd docker-local
$ docker-compose up -d
```

## Run backend

+ Config database connection

  ```
  $ cd backend
  $ cp .env.local .env
  ```

  Change value in `.env` file.

+ Install depedencies:

  ```
  yarn
  ```

+ Run server

  ```
  $ yarn start
  ```

## Run frontend

+ Config API endpoint

  ```
  $ cd frontend
  $ cp .env.local .env
  ```

  Change value in `.env` file.

+ Install depedencies:

  ```
  yarn
  ```

+ Run server dev

  ```
  $ yarn start
  ```

## Run to production

Change directory to `docker-prod` from `root`

```
$docker-compose up -d
```

## Format code:

+ backend

```
$ cd backend
$ yarn format
```

+ frontend

```
$ cd frontend
$ yarn format
```

## Default user

Admin: `admin/admin@123`

## Documentation

- [Role](./docs/Role.md)
