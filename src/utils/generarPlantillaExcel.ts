import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

// Ancho de columna en caracteres con el mismo margen que aplicaba xlsx (5 px sobre 6 px por carácter)
const anchoColumna = (caracteres: number): number => Math.trunc(((caracteres * 6 + 5) / 6) * 256) / 256;

// Las cadenas vacías se dejan como celdas vacías, igual que en la plantilla generada con xlsx
const filasSinCeldasVacias = (filas: string[][]): (string | null)[][] =>
  filas.map((fila) => fila.map((valor) => (valor === '' ? null : valor)));

/**
 * Genera y descarga una plantilla Excel para importar órdenes de entrada
 */
export async function generarPlantillaOrdenesEntrada(): Promise<void> {
  // Definir los datos de la plantilla
  const datos = [
    // Encabezados
    ['Proveedor', 'Producto', 'Fecha Estimada', 'Observaciones'],
    // Ejemplos de datos
    ['Productor San Juan', 'AGU001', '2025-10-15', 'Entrega matutina'],
    ['Rancho El Paraíso', 'Aguacate Hass', '2025-10-16', ''],
    ['Agrícola Los Pinos', 'TOM002', '2025-10-17', 'Verificar calidad'],
  ];

  // Crear un libro de trabajo
  const workbook = new ExcelJS.Workbook();

  // Crear hoja de datos
  const worksheet = workbook.addWorksheet('Órdenes de Entrada');
  worksheet.addRows(filasSinCeldasVacias(datos));

  // Configurar anchos de columna
  worksheet.columns = [
    { width: anchoColumna(25) }, // Proveedor
    { width: anchoColumna(20) }, // Producto
    { width: anchoColumna(18) }, // Fecha Estimada
    { width: anchoColumna(30) }, // Observaciones
  ];

  // Encabezados en negrita (primera fila)
  worksheet.getRow(1).font = { bold: true };

  // Crear hoja de instrucciones
  const instrucciones = [
    ['INSTRUCCIONES PARA IMPORTAR ÓRDENES DE ENTRADA'],
    [''],
    ['1. ESTRUCTURA DEL ARCHIVO'],
    ['   - Columna A: Proveedor (requerido)'],
    ['   - Columna B: Producto (requerido)'],
    ['   - Columna C: Fecha Estimada (requerido)'],
    ['   - Columna D: Observaciones (opcional)'],
    [''],
    ['2. VALIDACIONES'],
    ['   - Proveedor: Debe existir en el sistema'],
    ['   - Producto: Puede ser el código (ej: AGU001) o nombre completo'],
    ['   - Fecha: Formato YYYY-MM-DD o DD/MM/YYYY, no puede ser fecha pasada'],
    ['   - Observaciones: Máximo 500 caracteres'],
    [''],
    ['3. LÍMITES'],
    ['   - Tamaño máximo de archivo: 5MB'],
    ['   - Máximo de órdenes por importación: 1000'],
    [''],
    ['4. CONSEJOS'],
    ['   - Elimine las filas de ejemplo antes de importar sus datos'],
    ['   - Asegúrese de que los proveedores y productos estén registrados'],
    ['   - Use fechas en formato correcto'],
    ['   - Revise que no haya celdas vacías en columnas requeridas'],
    [''],
    ['5. RESULTADO'],
    ['   - Si todo es correcto: Verá "X órdenes importadas exitosamente"'],
    ['   - Si hay errores parciales: Verá cuántas se importaron y los errores'],
    ['   - Si hay error crítico: Revise el formato del archivo'],
  ];

  const worksheetInstrucciones = workbook.addWorksheet('Instrucciones');
  worksheetInstrucciones.addRows(filasSinCeldasVacias(instrucciones));

  // Configurar ancho de columna para instrucciones
  worksheetInstrucciones.columns = [{ width: anchoColumna(80) }];

  // Generar archivo Excel y descargarlo
  const buffer = await workbook.xlsx.writeBuffer();
  saveAs(
    new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
    'plantilla_ordenes_entrada.xlsx'
  );
}
