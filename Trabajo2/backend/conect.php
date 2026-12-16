<?php
$conexion = new mysqli("127.0.0.1", "root", "", "Pagina");

if ($conexion->connect_error) {
    die("Connection failed: " . $conexion->connect_error);
}
