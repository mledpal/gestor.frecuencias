namespace Radioescucha;

/// <summary>Panel del plugin: encender la conexión y copiar la clave.</summary>
public sealed class PanelConexion : UserControl
{
    private readonly RadioescuchaPlugin _plugin;
    private readonly CheckBox _activo = new() { Text = "Permitir la conexión de la web", AutoSize = true };
    private readonly Label _estado = new() { AutoSize = true, Margin = new Padding(3, 6, 3, 6), MaximumSize = new Size(260, 0) };
    private readonly TextBox _clave = new() { ReadOnly = true, Dock = DockStyle.Fill };
    private readonly NumericUpDown _puerto = new() { Minimum = 1024, Maximum = 65535, Dock = DockStyle.Fill };

    public PanelConexion(RadioescuchaPlugin plugin)
    {
        _plugin = plugin;
        var copiar = new Button { Text = "Copiar", Dock = DockStyle.Fill };
        var nueva = new Button { Text = "Cambiar clave", Dock = DockStyle.Fill };

        var tabla = new TableLayoutPanel { ColumnCount = 2, AutoSize = true, Dock = DockStyle.Top };
        tabla.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 50));
        tabla.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 50));
        tabla.Controls.Add(_activo);
        tabla.SetColumnSpan(_activo, 2);
        tabla.Controls.Add(_estado);
        tabla.SetColumnSpan(_estado, 2);
        tabla.Controls.Add(new Label { Text = "Clave para la web", AutoSize = true });
        tabla.SetColumnSpan(tabla.Controls[^1], 2);
        tabla.Controls.Add(_clave);
        tabla.SetColumnSpan(_clave, 2);
        tabla.Controls.Add(copiar);
        tabla.Controls.Add(nueva);
        tabla.Controls.Add(new Label { Text = "Puerto", AutoSize = true, Anchor = AnchorStyles.Left });
        tabla.Controls.Add(_puerto);

        AutoSize = true;
        Dock = DockStyle.Top;
        Size = new Size(270, 200);
        Controls.Add(tabla);

        _puerto.Value = _plugin.Puerto;
        Mostrar();

        _activo.CheckedChanged += (_, _) =>
        {
            if (_activo.Checked == (_plugin.IsActive || _plugin.Error is not null))
            {
                return;
            }

            if (_activo.Checked)
            {
                _plugin.Activar();
            }
            else
            {
                _plugin.Desactivar();
            }

            Mostrar();
        };
        _puerto.ValueChanged += (_, _) =>
        {
            _plugin.CambiarPuerto((int)_puerto.Value);
            Mostrar();
        };
        copiar.Click += (_, _) => Clipboard.SetText(_plugin.Clave);
        nueva.Click += (_, _) =>
        {
            _plugin.NuevaClave();
            Mostrar();
        };
    }

    private void Mostrar()
    {
        _activo.Checked = _plugin.IsActive || _plugin.Error is not null;
        _clave.Text = _plugin.Clave;
        _estado.Text = _plugin.Error ?? (_plugin.IsActive
            ? "Preparado. Pega la clave en la web: menú → SDR#."
            : "Desconectado");
    }
}
